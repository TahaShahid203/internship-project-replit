import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const pdfProcessingJobs = pgTable("pdf_processing_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileName: text("file_name").notNull(),
  fileSize: text("file_size").notNull(),
  prompt: text("prompt").notNull(),
  status: text("status").notNull(), // 'uploading', 'processing', 'completed', 'failed'
  humanizeText: boolean("humanize_text").default(true),
  preserveFormatting: boolean("preserve_formatting").default(false),
  appliedChanges: json("applied_changes").$type<string[]>().default([]),
  outputFileName: text("output_file_name"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  errorMessage: text("error_message"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPdfJobSchema = createInsertSchema(pdfProcessingJobs).pick({
  fileName: true,
  fileSize: true,
  prompt: true,
  humanizeText: true,
  preserveFormatting: true,
});

export const updatePdfJobSchema = createInsertSchema(pdfProcessingJobs).pick({
  status: true,
  appliedChanges: true,
  outputFileName: true,
  completedAt: true,
  errorMessage: true,
}).partial();

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type PdfProcessingJob = typeof pdfProcessingJobs.$inferSelect;
export type InsertPdfJob = z.infer<typeof insertPdfJobSchema>;
export type UpdatePdfJob = z.infer<typeof updatePdfJobSchema>;
