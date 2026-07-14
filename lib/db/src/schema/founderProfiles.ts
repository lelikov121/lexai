import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const founderProfilesTable = pgTable("founder_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  companyName: text("company_name").notNull(),
  industry: text("industry").notNull(),
  stage: text("stage").notNull(),
  budgetMin: integer("budget_min"),
  budgetMax: integer("budget_max"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertFounderProfileSchema = createInsertSchema(
  founderProfilesTable,
).omit({ createdAt: true });
export type InsertFounderProfile = z.infer<typeof insertFounderProfileSchema>;
export type FounderProfile = typeof founderProfilesTable.$inferSelect;
