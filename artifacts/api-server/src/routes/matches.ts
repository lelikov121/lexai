import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import {
  db,
  matchesTable,
  lawyerProfilesTable,
  usersTable,
  founderProfilesTable,
  intakeConversationsTable,
} from "@workspace/db";
import {
  GenerateMatchesBody,
  UpdateMatchStatusParams,
  UpdateMatchStatusBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { scoreLawyerMatch } from "../lib/matching";

const router: IRouter = Router();

async function lawyerSummaryFor(userId: string) {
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

router.get("/matches", requireAuth, async (req, res): Promise<void> => {
  const matches = await db
    .select()
    .from(matchesTable)
    .where(eq(matchesTable.founderId, req.userId!))
    .orderBy(desc(matchesTable.score));

  const withLawyers = await Promise.all(
    matches.map(async (m) => ({
      ...m,
      lawyer: await lawyerSummaryFor(m.lawyerId),
    })),
  );

  res.json(withLawyers.filter((m) => m.lawyer !== null));
});

router.post("/matches/generate", requireAuth, async (req, res): Promise<void> => {
  const parsed = GenerateMatchesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conversation] = await db
    .select()
    .from(intakeConversationsTable)
    .where(
      and(
        eq(intakeConversationsTable.id, parsed.data.conversationId),
        eq(intakeConversationsTable.founderId, req.userId!),
      ),
    );

  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const [founderProfile] = await db
    .select()
    .from(founderProfilesTable)
    .where(eq(founderProfilesTable.userId, req.userId!));

  const verifiedLawyers = await db
    .select()
    .from(lawyerProfilesTable)
    .where(eq(lawyerProfilesTable.verified, true));

  const ranked = verifiedLawyers
    .map((lawyer) => ({
      lawyer,
      score: scoreLawyerMatch({
        lawyer,
        categoryTags: conversation.categoryTags,
        budgetMin: founderProfile?.budgetMin ?? null,
        budgetMax: founderProfile?.budgetMax ?? null,
      }),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const created = [];
  for (const { lawyer, score } of ranked) {
    const [match] = await db
      .insert(matchesTable)
      .values({
        founderId: req.userId!,
        lawyerId: lawyer.userId,
        conversationId: conversation.id,
        score,
        status: "suggested",
      })
      .returning();
    created.push({ ...match, lawyer: await lawyerSummaryFor(lawyer.userId) });
  }

  res.json(created);
});

router.patch("/matches/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateMatchStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsedBody = UpdateMatchStatusBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: parsedBody.error.message });
    return;
  }

  const [updated] = await db
    .update(matchesTable)
    .set({ status: parsedBody.data.status })
    .where(
      and(
        eq(matchesTable.id, params.data.id),
        eq(matchesTable.founderId, req.userId!),
      ),
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Match not found" });
    return;
  }

  res.json({ ...updated, lawyer: await lawyerSummaryFor(updated.lawyerId) });
});

export default router;
