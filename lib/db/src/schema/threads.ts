import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { matchesTable } from "./matches";

export const threadsTable = pgTable("threads", {
  id: serial("id").primaryKey(),
  founderId: text("founder_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  lawyerId: text("lawyer_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  matchId: integer("match_id").references(() => matchesTable.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertThreadSchema = createInsertSchema(threadsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertThread = z.infer<typeof insertThreadSchema>;
export type Thread = typeof threadsTable.$inferSelect;
