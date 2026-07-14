import {
  pgTable,
  text,
  serial,
  integer,
  real,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { intakeConversationsTable } from "./intake";

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  founderId: text("founder_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  lawyerId: text("lawyer_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  conversationId: integer("conversation_id").references(
    () => intakeConversationsTable.id,
    { onDelete: "set null" },
  ),
  status: text("status", { enum: ["suggested", "accepted", "declined"] })
    .notNull()
    .default("suggested"),
  score: real("score").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertMatchSchema = createInsertSchema(matchesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
