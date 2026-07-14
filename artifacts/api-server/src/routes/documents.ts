import { Router, type IRouter } from "express";
import { and, desc, eq, or } from "drizzle-orm";
import {
  db,
  documentsTable,
  documentTemplatesTable,
  matchesTable,
  usersTable,
} from "@workspace/db";
import {
  CreateDocumentBody,
  UpdateDocumentBody,
  SubmitDocumentForReviewBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { lawyerSummaryFor } from "../lib/lawyerSummary";
import { ObjectStorageService } from "../lib/objectStorage";
import { mergeTemplateFields, renderDocumentPdf } from "../lib/documentGenerator";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

async function documentResponse(doc: typeof documentsTable.$inferSelect) {
  const [template] = await db
    .select()
    .from(documentTemplatesTable)
    .where(eq(documentTemplatesTable.id, doc.templateId));
  const lawyer = doc.lawyerId ? await lawyerSummaryFor(doc.lawyerId) : null;
  return {
    ...doc,
    template: template
      ? {
          id: template.id,
          name: template.name,
          category: template.category,
          description: template.description,
          fields: template.fields,
        }
      : null,
    lawyer,
  };
}

async function generateAndStorePdf(params: {
  templateName: string;
  bodyTemplate: string;
  filledFields: Record<string, string>;
}): Promise<string> {
  const body = mergeTemplateFields(params.bodyTemplate, params.filledFields);
  const pdfBytes = await renderDocumentPdf({
    title: params.templateName,
    body,
  });
  const uploadUrl = await objectStorageService.getObjectEntityUploadURL();
  const objectPath = objectStorageService.normalizeObjectEntityPath(uploadUrl);
  await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "application/pdf" },
    body: Buffer.from(pdfBytes),
  });
  return objectPath;
}

router.get("/documents/templates", requireAuth, async (_req, res) => {
  const templates = await db.select().from(documentTemplatesTable);
  res.json(
    templates.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      fields: t.fields,
    })),
  );
});

router.get(
  "/documents/templates/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    const [template] = await db
      .select()
      .from(documentTemplatesTable)
      .where(eq(documentTemplatesTable.id, id));
    if (!template) {
      res.status(404).json({ error: "Template not found" });
      return;
    }
    res.json({
      id: template.id,
      name: template.name,
      category: template.category,
      description: template.description,
      fields: template.fields,
    });
  },
);

router.get("/documents", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!));

  const docs = await db
    .select()
    .from(documentsTable)
    .where(
      user?.role === "lawyer"
        ? eq(documentsTable.lawyerId, req.userId!)
        : eq(documentsTable.founderId, req.userId!),
    )
    .orderBy(desc(documentsTable.updatedAt));

  res.json(await Promise.all(docs.map(documentResponse)));
});

router.post("/documents", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [template] = await db
    .select()
    .from(documentTemplatesTable)
    .where(eq(documentTemplatesTable.id, parsed.data.templateId));
  if (!template) {
    res.status(404).json({ error: "Template not found" });
    return;
  }

  const objectPath = await generateAndStorePdf({
    templateName: template.name,
    bodyTemplate: template.bodyTemplate,
    filledFields: parsed.data.filledFields,
  });

  const [doc] = await db
    .insert(documentsTable)
    .values({
      founderId: req.userId!,
      templateId: template.id,
      filledFields: parsed.data.filledFields,
      objectPath,
      status: "draft",
    })
    .returning();

  res.status(201).json(await documentResponse(doc));
});

router.get("/documents/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [doc] = await db
    .select()
    .from(documentsTable)
    .where(
      and(
        eq(documentsTable.id, id),
        or(
          eq(documentsTable.founderId, req.userId!),
          eq(documentsTable.lawyerId, req.userId!),
        ),
      ),
    );
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }
  res.json(await documentResponse(doc));
});

router.patch(
  "/documents/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    const parsed = UpdateDocumentBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [existing] = await db
      .select()
      .from(documentsTable)
      .where(
        and(
          eq(documentsTable.id, id),
          or(
            eq(documentsTable.founderId, req.userId!),
            eq(documentsTable.lawyerId, req.userId!),
          ),
        ),
      );
    if (!existing) {
      res.status(404).json({ error: "Document not found" });
      return;
    }

    const updates: Partial<typeof documentsTable.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.status) updates.status = parsed.data.status;
    if (parsed.data.reviewNote !== undefined)
      updates.reviewNote = parsed.data.reviewNote;

    if (parsed.data.filledFields) {
      const [template] = await db
        .select()
        .from(documentTemplatesTable)
        .where(eq(documentTemplatesTable.id, existing.templateId));
      updates.filledFields = parsed.data.filledFields;
      if (template) {
        updates.objectPath = await generateAndStorePdf({
          templateName: template.name,
          bodyTemplate: template.bodyTemplate,
          filledFields: parsed.data.filledFields,
        });
      }
    }

    const [updated] = await db
      .update(documentsTable)
      .set(updates)
      .where(eq(documentsTable.id, id))
      .returning();

    res.json(await documentResponse(updated));
  },
);

router.post(
  "/documents/:id/submit-for-review",
  requireAuth,
  async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    const parsed = SubmitDocumentForReviewBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [existing] = await db
      .select()
      .from(documentsTable)
      .where(
        and(
          eq(documentsTable.id, id),
          eq(documentsTable.founderId, req.userId!),
        ),
      );
    if (!existing) {
      res.status(404).json({ error: "Document not found" });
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
        error: "You can only send documents to a lawyer you've accepted a match with",
      });
      return;
    }

    const [updated] = await db
      .update(documentsTable)
      .set({
        lawyerId: parsed.data.lawyerId,
        status: "under_review",
        updatedAt: new Date(),
      })
      .where(eq(documentsTable.id, id))
      .returning();

    res.json(await documentResponse(updated));
  },
);

export default router;
