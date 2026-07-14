import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export type DocumentTemplateField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "number";
  required: boolean;
  placeholder?: string;
};

export const documentTemplatesTable = pgTable("document_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  fields: jsonb("fields").$type<DocumentTemplateField[]>().notNull(),
  bodyTemplate: text("body_template").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertDocumentTemplateSchema = createInsertSchema(
  documentTemplatesTable,
).omit({ id: true, createdAt: true });
export type InsertDocumentTemplate = z.infer<
  typeof insertDocumentTemplateSchema
>;
export type DocumentTemplate = typeof documentTemplatesTable.$inferSelect;
