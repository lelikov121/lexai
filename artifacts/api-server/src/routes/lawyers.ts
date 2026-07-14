import { Router, type IRouter } from "express";
import { and, eq, ilike, or } from "drizzle-orm";
import { db, usersTable, lawyerProfilesTable } from "@workspace/db";
import {
  ListLawyersQueryParams,
  GetLawyerParams,
  UpdateMyLawyerProfileBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

function toSummary(
  lawyer: typeof lawyerProfilesTable.$inferSelect,
  name: string | null,
) {
  return {
    userId: lawyer.userId,
    name: name ?? "",
    photoUrl: lawyer.photoUrl,
    state: lawyer.state,
    practiceAreas: lawyer.practiceAreas,
    yearsExperience: lawyer.yearsExperience,
    rateMin: lawyer.rateMin,
    rateMax: lawyer.rateMax,
    bio: lawyer.bio,
    verified: lawyer.verified,
    ratingAvg: lawyer.ratingAvg,
  };
}

router.get("/lawyers", requireAuth, async (req, res): Promise<void> => {
  const query = ListLawyersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [eq(lawyerProfilesTable.verified, true)];
  if (query.data.search) {
    const term = `%${query.data.search}%`;
    conditions.push(
      or(
        ilike(lawyerProfilesTable.bio, term),
        ilike(usersTable.name, term),
      )!,
    );
  }

  const rows = await db
    .select({ lawyer: lawyerProfilesTable, name: usersTable.name })
    .from(lawyerProfilesTable)
    .innerJoin(usersTable, eq(usersTable.id, lawyerProfilesTable.userId))
    .where(and(...conditions));

  const filtered = query.data.practiceArea
    ? rows.filter((r) => r.lawyer.practiceAreas.includes(query.data.practiceArea!))
    : rows;

  res.json(filtered.map((r) => toSummary(r.lawyer, r.name)));
});

router.get("/lawyers/me", requireAuth, async (req, res): Promise<void> => {
  const [row] = await db
    .select({ lawyer: lawyerProfilesTable, name: usersTable.name })
    .from(lawyerProfilesTable)
    .innerJoin(usersTable, eq(usersTable.id, lawyerProfilesTable.userId))
    .where(eq(lawyerProfilesTable.userId, req.userId!));

  if (!row) {
    res.status(404).json({ error: "No lawyer profile yet" });
    return;
  }
  res.json(toSummary(row.lawyer, row.name));
});

router.patch("/lawyers/me", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateMyLawyerProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(lawyerProfilesTable)
    .set(parsed.data)
    .where(eq(lawyerProfilesTable.userId, req.userId!))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "No lawyer profile yet" });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!));

  res.json(toSummary(updated, user?.name ?? null));
});

router.get("/lawyers/:userId", requireAuth, async (req, res): Promise<void> => {
  const params = GetLawyerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({ lawyer: lawyerProfilesTable, name: usersTable.name })
    .from(lawyerProfilesTable)
    .innerJoin(usersTable, eq(usersTable.id, lawyerProfilesTable.userId))
    .where(eq(lawyerProfilesTable.userId, params.data.userId));

  if (!row) {
    res.status(404).json({ error: "Lawyer not found" });
    return;
  }

  res.json(toSummary(row.lawyer, row.name));
});

export default router;
