import { type User, type InsertUser, type PdfProcessingJob, type InsertPdfJob, type UpdatePdfJob } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getPdfJob(id: string): Promise<PdfProcessingJob | undefined>;
  createPdfJob(job: InsertPdfJob & { status: string }): Promise<PdfProcessingJob>;
  updatePdfJob(id: string, updates: UpdatePdfJob): Promise<PdfProcessingJob | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private pdfJobs: Map<string, PdfProcessingJob>;

  constructor() {
    this.users = new Map();
    this.pdfJobs = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getPdfJob(id: string): Promise<PdfProcessingJob | undefined> {
    return this.pdfJobs.get(id);
  }

  async createPdfJob(jobData: InsertPdfJob & { status: string }): Promise<PdfProcessingJob> {
    const id = randomUUID();
    const job: PdfProcessingJob = {
      id,
      fileName: jobData.fileName,
      fileSize: jobData.fileSize,
      prompt: jobData.prompt,
      status: jobData.status,
      humanizeText: jobData.humanizeText ?? true,
      preserveFormatting: jobData.preserveFormatting ?? false,
      appliedChanges: [],
      outputFileName: null,
      createdAt: new Date(),
      completedAt: null,
      errorMessage: null,
    };
    
    this.pdfJobs.set(id, job);
    return job;
  }

  async updatePdfJob(id: string, updates: UpdatePdfJob): Promise<PdfProcessingJob | undefined> {
    const existingJob = this.pdfJobs.get(id);
    if (!existingJob) {
      return undefined;
    }

    const updatedJob: PdfProcessingJob = {
      ...existingJob,
      ...updates,
      appliedChanges: updates.appliedChanges !== undefined ? updates.appliedChanges : existingJob.appliedChanges,
    };

    this.pdfJobs.set(id, updatedJob);
    return updatedJob;
  }
}

export const storage = new MemStorage();
