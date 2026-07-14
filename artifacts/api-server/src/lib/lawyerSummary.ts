import { eq } from "drizzle-orm";
import { db, lawyerProfilesTable, usersTable } from "@workspace/db";

/** Shared helper for joining a lawyer's profile + display name for API responses. */
export async function lawyerSummaryFor(userId: string) {
  const [row] = await db
    .select({ lawyer: lawyerProfilesTable, name: usersTable.name })
    .from(lawyerProfilesTable)
    .innerJoin(usersTable, eq(usersTable.id, lawyerProfilesTable.userId))
    .where(eq(lawyerProfilesTable.userId, userId));
  if (!row) return null;
  return {
    userId: row.lawyer.userId,
    name: row.name ?? "",
    photoUrl: row.lawyer.photoUrl,
    state: row.lawyer.state,
    practiceAreas: row.lawyer.practiceAreas,
    yearsExperience: row.lawyer.yearsExperience,
    rateMin: row.lawyer.rateMin,
    rateMax: row.lawyer.rateMax,
    bio: row.lawyer.bio,
    verified: row.lawyer.verified,
    ratingAvg: row.lawyer.ratingAvg,
  };
}
