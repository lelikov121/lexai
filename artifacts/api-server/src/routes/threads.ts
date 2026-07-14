import { Router, type IRouter } from "express";
import { and, asc, desc, eq, or } from "drizzle-orm";
import { db, threadsTable, messagesTable, matchesTable, usersTable } from "@workspace/db";
import { CreateThreadBody, SendThreadMessageBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function threadResponse(thread: typeof threadsTable.$inferSelect, currentUserId: string) {
  const counterpartId =
    thread.founderId === currentUserId ? thread.lawyerId : thread.founderId;
  const [counterpart] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, counterpartId));
  return {
    ...thread,
    counterpart: {
      id: counterpartId,
      name: counterpart?.name ?? "",
      role: counterpart?.role ?? null,
    },
  };
}

router.get("/threads", requireAuth, async (req, res): Promise<void> => {
  const threads = await db
    .select()
    .from(threadsTable)
    .where(
      or(
        eq(threadsTable.founderId, req.userId!),
        eq(threadsTable.lawyerId, req.userId!),
      ),
    )
    .orderBy(desc(threadsTable.createdAt));

  res.json(await Promise.all(threads.map((t) => threadResponse(t, req.userId!))));
});

router.post("/threads", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateThreadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [acceptedMatch] = await db
    .select()
    .from(matchesTable)
    .where(
      and(
        eq(matchesTable.founderId, req.userId!),
        eq(matchesTable.lawyerId, parsed.data.lawyerId),
        eq(matchesTable.status, "accepted"),
      ),
    );
  if (!acceptedMatch) {
    res.status(404).json({
      error: "You can only message a lawyer you've accepted a match with",
    });
    return;
  }

  const [existing] = await db
    .select()
    .from(threadsTable)
    .where(
      and(
        eq(threadsTable.founderId, req.userId!),
        eq(threadsTable.lawyerId, parsed.data.lawyerId),
      ),
    );
  if (existing) {
    res.status(201).json(await threadResponse(existing, req.userId!));
    return;
  }

  const [thread] = await db
    .insert(threadsTable)
    .values({
      founderId: req.userId!,
      lawyerId: parsed.data.lawyerId,
      matchId: parsed.data.matchId ?? acceptedMatch.id,
    })
    .returning();

  res.status(201).json(await threadResponse(thread, req.userId!));
});

router.get(
  "/threads/:id/messages",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    const [thread] = await db
      .select()
      .from(threadsTable)
      .where(
        and(
          eq(threadsTable.id, id),
          or(
            eq(threadsTable.founderId, req.userId!),
            eq(threadsTable.lawyerId, req.userId!),
          ),
        ),
      );
    if (!thread) {
      res.status(404).json({ error: "Thread not found" });
      return;
    }

    const messages = await db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.threadId, id))
      .orderBy(asc(messagesTable.createdAt));

    res.json(messages);
  },
);

router.post(
  "/threads/:id/messages",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    const parsed = SendThreadMessageBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [thread] = await db
      .select()
      .from(threadsTable)
      .where(
        and(
          eq(threadsTable.id, id),
          or(
            eq(threadsTable.founderId, req.userId!),
            eq(threadsTable.lawyerId, req.userId!),
          ),
        ),
      );
    if (!thread) {
      res.status(404).json({ error: "Thread not found" });
      return;
    }

    const [message] = await db
      .insert(messagesTable)
      .values({
        threadId: id,
        senderId: req.userId!,
        body: parsed.data.body,
        attachmentPath: parsed.data.attachmentPath ?? null,
      })
      .returning();

    res.status(201).json(message);
  },
);

export default router;
