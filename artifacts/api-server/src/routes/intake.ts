import { Router, type IRouter } from "express";
import { and, asc, desc, eq } from "drizzle-orm";
import {
  db,
  intakeConversationsTable,
  intakeMessagesTable,
} from "@workspace/db";
import {
  GetIntakeConversationParams,
  SendIntakeMessageParams,
  SendIntakeMessageBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { runIntakeTriage } from "../lib/intakeAssistant";

const router: IRouter = Router();

router.get(
  "/intake/conversations",
  requireAuth,
  async (req, res): Promise<void> => {
    const conversations = await db
      .select()
      .from(intakeConversationsTable)
      .where(eq(intakeConversationsTable.founderId, req.userId!))
      .orderBy(desc(intakeConversationsTable.createdAt));
    res.json(conversations);
  },
);

router.post(
  "/intake/conversations",
  requireAuth,
  async (req, res): Promise<void> => {
    const [conversation] = await db
      .insert(intakeConversationsTable)
      .values({ founderId: req.userId! })
      .returning();
    res.status(201).json(conversation);
  },
);

router.get(
  "/intake/conversations/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = GetIntakeConversationParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [conversation] = await db
      .select()
      .from(intakeConversationsTable)
      .where(
        and(
          eq(intakeConversationsTable.id, params.data.id),
          eq(intakeConversationsTable.founderId, req.userId!),
        ),
      );

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const messages = await db
      .select()
      .from(intakeMessagesTable)
      .where(eq(intakeMessagesTable.conversationId, conversation.id))
      .orderBy(asc(intakeMessagesTable.createdAt));

    res.json({ conversation, messages });
  },
);

router.post(
  "/intake/conversations/:id/messages",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = SendIntakeMessageParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }
    const parsedBody = SendIntakeMessageBody.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: parsedBody.error.message });
      return;
    }

    const [conversation] = await db
      .select()
      .from(intakeConversationsTable)
      .where(
        and(
          eq(intakeConversationsTable.id, params.data.id),
          eq(intakeConversationsTable.founderId, req.userId!),
        ),
      );

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const priorMessages = await db
      .select()
      .from(intakeMessagesTable)
      .where(eq(intakeMessagesTable.conversationId, conversation.id))
      .orderBy(asc(intakeMessagesTable.createdAt));

    const [userMessage] = await db
      .insert(intakeMessagesTable)
      .values({
        conversationId: conversation.id,
        role: "user",
        content: parsedBody.data.content,
      })
      .returning();

    const triage = await runIntakeTriage([
      ...priorMessages.map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: parsedBody.data.content },
    ]);

    if (!triage) {
      req.log.warn("Intake triage requested but no AI provider is configured");
      res.status(503).json({
        error:
          "The AI intake assistant is not configured yet. Add an OPENAI_API_KEY to enable it.",
      });
      return;
    }

    const [assistantMessage] = await db
      .insert(intakeMessagesTable)
      .values({
        conversationId: conversation.id,
        role: "assistant",
        content: triage.reply,
      })
      .returning();

    const mergedTags = Array.from(
      new Set([...conversation.categoryTags, ...triage.categoryTags]),
    );

    const [updatedConversation] = await db
      .update(intakeConversationsTable)
      .set({
        categoryTags: mergedTags,
        riskLevel: triage.riskLevel ?? conversation.riskLevel,
        title: conversation.title ?? parsedBody.data.content.slice(0, 60),
      })
      .where(eq(intakeConversationsTable.id, conversation.id))
      .returning();

    res.json({
      conversation: updatedConversation,
      userMessage,
      assistantMessage,
    });
  },
);

export default router;
