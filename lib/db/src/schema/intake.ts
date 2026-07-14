import {
  pgTable,
  text,
  serial,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const intakeConversationsTable = pgTable("intake_conversations", {
  id: serial("id").primaryKey(),
  founderId: text("founder_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  title: text("title"),
  categoryTags: text("category_tags").array().notNull().default([]),
  riskLevel: text("risk_level", { enum: ["low", "medium", "high"] }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertIntakeConversationSchema = createInsertSchema(
  intakeConversationsTable,
).omit({ id: true, createdAt: true });
export type InsertIntakeConversation = z.infer<
  typeof insertIntakeConversationSchema
>;
export type IntakeConversation = typeof intakeConversationsTable.$inferSelect;

export const intakeMessagesTable = pgTable("intake_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => intakeConversationsTable.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["user", "assistant"] }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertIntakeMessageSchema = createInsertSchema(
  intakeMessagesTable,
).omit({ id: true, createdAt: true });
export type InsertIntakeMessage = z.infer<typeof insertIntakeMessageSchema>;
export type IntakeMessage = typeof intakeMessagesTable.$inferSelect;
