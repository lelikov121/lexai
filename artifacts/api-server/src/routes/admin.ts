import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import {
  db,
  usersTable,
  lawyerProfilesTable,
  documentsTable,
  matchesTable,
  threadsTable,
} from "@workspace/db";
import { UpdateLawyerVerificationBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function requireAdmin(
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction,
): Promise<void> {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!));
  if (!user || user.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

router.get(
  "/admin/overview",
  requireAuth,
  requireAdmin,
  async (_req, res) => {
    const allUsers = await db.select().from(usersTable);
    const allLawyers = await db.select().from(lawyerProfilesTable);
    const allDocuments = await db.select().from(documentsTable);
    const allMatches = await db.select().from(matchesTable);
    const allThreads = await db.select().from(threadsTable);

    res.json({
      totalUsers: allUsers.length,
      founderCount: allUsers.filter((u) => u.role === "founder").length,
      lawyerCount: allUsers.filter((u) => u.role === "lawyer").length,
      pendingLawyerCount: allLawyers.filter((l) => !l.verified).length,
      totalDocuments: allDocuments.length,
      totalMatches: allMatches.length,
      totalThreads: allThreads.length,
    });
  },
);

router.get("/admin/users", requireAuth, requireAdmin, async (_req, res) => {
  const users = await db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));
  res.json(users);
});

router.get(
  "/admin/lawyers",
  requireAuth,
  requireAdmin,
  async (req, res): Promise<void> => {
    const verifiedParam = req.query.verified;
    const rows = await db
      .select({ lawyer: lawyerProfilesTable, user: usersTable })
      .from(lawyerProfilesTable)
      .innerJoin(usersTable, eq(usersTable.id, lawyerProfilesTable.userId))
      .orderBy(desc(lawyerProfilesTable.createdAt));

    const filtered =
      verifiedParam !== undefined
        ? rows.filter((r) => r.lawyer.verified === (verifiedParam === "true"))
        : rows;

    res.json(
      filtered.map(({ lawyer, user }) => ({
        userId: lawyer.userId,
        name: user.name ?? "",
        email: user.email,
        photoUrl: lawyer.photoUrl,
        state: lawyer.state,
        practiceAreas: lawyer.practiceAreas,
        yearsExperience: lawyer.yearsExperience,
        rateMin: lawyer.rateMin,
        rateMax: lawyer.rateMax,
        bio: lawyer.bio,
        verified: lawyer.verified,
        ratingAvg: lawyer.ratingAvg,
        createdAt: lawyer.createdAt,
      })),
    );
  },
);

router.patch(
  "/admin/lawyers/:userId/verification",
  requireAuth,
  requireAdmin,
  async (req, res): Promise<void> => {
    const parsed = UpdateLawyerVerificationBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [updated] = await db
      .update(lawyerProfilesTable)
      .set({ verified: parsed.data.verified })
      .where(eq(lawyerProfilesTable.userId, String(req.params.userId)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Lawyer not found" });
      return;
    }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, updated.userId));

    res.json({
      userId: updated.userId,
      name: user?.name ?? "",
      email: user?.email ?? "",
      photoUrl: updated.photoUrl,
      state: updated.state,
      practiceAreas: updated.practiceAreas,
      yearsExperience: updated.yearsExperience,
      rateMin: updated.rateMin,
      rateMax: updated.rateMax,
      bio: updated.bio,
      verified: updated.verified,
      ratingAvg: updated.ratingAvg,
      createdAt: updated.createdAt,
    });
  },
);

export default router;
