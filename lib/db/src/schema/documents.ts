import {
  pgTable,
  serial,
  text,
  integer,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { documentTemplatesTable } from "./documentTemplates";

export const documentsTable = pgTable("documents", {
  id: serial("id").primaryKey(),
  founderId: text("founder_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  templateId: integer("template_id")
    .notNull()
    .references(() => documentTemplatesTable.id, { onDelete: "restrict" }),
  lawyerId: text("lawyer_id").references(() => usersTable.id, {
    onDelete: "set null",
  }),
  filledFields: jsonb("filled_fields")
    .$type<Record<string, string>>()
    .notNull(),
  objectPath: text("object_path"),
  status: text("status", { enum: ["draft", "under_review", "final"] })
    .notNull()
    .default("draft"),
  reviewNote: text("review_note"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documentsTable.$inferSelect;
