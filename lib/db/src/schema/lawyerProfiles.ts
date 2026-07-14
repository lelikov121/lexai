import {
  pgTable,
  text,
  integer,
  real,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const lawyerProfilesTable = pgTable("lawyer_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  barNumber: text("bar_number").notNull(),
  state: text("state").notNull(),
  practiceAreas: text("practice_areas").array().notNull(),
  yearsExperience: integer("years_experience").notNull(),
  rateMin: real("rate_min").notNull(),
  rateMax: real("rate_max").notNull(),
  bio: text("bio").notNull(),
  photoUrl: text("photo_url"),
  verified: boolean("verified").notNull().default(false),
  ratingAvg: real("rating_avg").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertLawyerProfileSchema = createInsertSchema(
  lawyerProfilesTable,
).omit({ createdAt: true });
export type InsertLawyerProfile = z.infer<typeof insertLawyerProfileSchema>;
export type LawyerProfile = typeof lawyerProfilesTable.$inferSelect;
