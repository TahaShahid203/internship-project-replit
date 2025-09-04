import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { parseEditingInstructions, humanizeText } from "./services/gemini";
import { processPdf } from "./services/pdf";
import { insertPdfJobSchema, updatePdfJobSchema } from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload PDF and create processing job
  app.post("/api/pdf/upload", upload.single('pdf'), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No PDF file uploaded" });
      }

      const { prompt, humanizeText = true, preserveFormatting = false } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      // Validate input
      const jobData = insertPdfJobSchema.parse({
        fileName: req.file.originalname,
        fileSize: `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`,
        prompt,
        humanizeText: humanizeText === 'true',
        preserveFormatting: preserveFormatting === 'true',
      });

      // Create job in storage
      const job = await storage.createPdfJob({
        ...jobData,
        status: 'uploading',
      });

      // Start processing asynchronously
      processJobAsync(job.id, req.file.path, prompt, humanizeText === 'true', preserveFormatting === 'true');

      res.json({ jobId: job.id, status: job.status });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Get job status
  app.get("/api/pdf/job/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getPdfJob(jobId);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      res.json(job);
    } catch (error) {
      console.error("Get job error:", error);
      res.status(500).json({ error: "Failed to get job status" });
    }
  });

  // Download processed PDF
  app.get("/api/pdf/download/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getPdfJob(jobId);
      
      if (!job || job.status !== 'completed' || !job.outputFileName) {
        return res.status(404).json({ error: "Processed file not found" });
      }

      const filePath = path.join('uploads', job.outputFileName);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "File not found on disk" });
      }

      res.download(filePath, job.outputFileName);
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ error: "Failed to download file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Async function to process PDF job
async function processJobAsync(
  jobId: string, 
  filePath: string, 
  prompt: string, 
  humanizeText: boolean, 
  preserveFormatting: boolean
) {
  try {
    // Update status to processing
    await storage.updatePdfJob(jobId, { status: 'processing' });

    // Parse editing instructions using Gemini
    const { instructions } = await parseEditingInstructions(prompt);

    // Process the PDF
    const result = await processPdf(filePath, instructions, humanizeText, preserveFormatting);

    if (result.success && result.outputPath) {
      // Update job with success status
      await storage.updatePdfJob(jobId, {
        status: 'completed',
        appliedChanges: result.appliedChanges,
        outputFileName: path.basename(result.outputPath),
        completedAt: new Date(),
      });
    } else {
      // Update job with error status
      await storage.updatePdfJob(jobId, {
        status: 'failed',
        errorMessage: result.error || 'Unknown error occurred',
      });
    }

    // Clean up original uploaded file
    fs.unlink(filePath, (err) => {
      if (err) console.error('Error deleting uploaded file:', err);
    });

  } catch (error) {
    console.error('Processing job error:', error);
    await storage.updatePdfJob(jobId, {
      status: 'failed',
      errorMessage: `Processing failed: ${error}`,
    });
  }
}
