import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import {
  db,
  usersTable,
  founderProfilesTable,
  lawyerProfilesTable,
} from "@workspace/db";
import { OnboardUserBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function loadCurrentUser(userId: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));
  if (!user) return null;

  const [founderProfile] = await db
    .select()
    .from(founderProfilesTable)
    .where(eq(founderProfilesTable.userId, userId));
  const [lawyerProfile] = await db
    .select()
    .from(lawyerProfilesTable)
    .where(eq(lawyerProfilesTable.userId, userId));

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    founderProfile: founderProfile
      ? {
          companyName: founderProfile.companyName,
          industry: founderProfile.industry,
          stage: founderProfile.stage,
          budgetMin: founderProfile.budgetMin,
          budgetMax: founderProfile.budgetMax,
        }
      : null,
    lawyerProfile: lawyerProfile
      ? {
          userId: lawyerProfile.userId,
          name: user.name ?? "",
          photoUrl: lawyerProfile.photoUrl,
          state: lawyerProfile.state,
          practiceAreas: lawyerProfile.practiceAreas,
          yearsExperience: lawyerProfile.yearsExperience,
          rateMin: lawyerProfile.rateMin,
          rateMax: lawyerProfile.rateMax,
          bio: lawyerProfile.bio,
          verified: lawyerProfile.verified,
          ratingAvg: lawyerProfile.ratingAvg,
        }
      : null,
  };
}

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const current = await loadCurrentUser(req.userId!);
  if (!current) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  res.json(current);
});

router.post("/users/onboard", requireAuth, async (req, res): Promise<void> => {
  const parsed = OnboardUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { role, name, founderProfile, lawyerProfile } = parsed.data;
  const userId = req.userId!;

  await db
    .update(usersTable)
    .set({ role, name })
    .where(eq(usersTable.id, userId));

  if (role === "founder" && founderProfile) {
    await db
      .insert(founderProfilesTable)
      .values({ userId, ...founderProfile })
      .onConflictDoUpdate({
        target: founderProfilesTable.userId,
        set: founderProfile,
      });
  }

  if (role === "lawyer" && lawyerProfile) {
    await db
      .insert(lawyerProfilesTable)
      .values({ userId, ...lawyerProfile })
      .onConflictDoUpdate({
        target: lawyerProfilesTable.userId,
        set: lawyerProfile,
      });
  }

  const current = await loadCurrentUser(userId);
  res.json(current);
});

export default router;
