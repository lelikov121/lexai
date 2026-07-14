import { logger } from "./logger";

const PRACTICE_AREAS = [
  "contracts",
  "intellectual_property",
  "employment",
  "corporate_formation",
  "compliance",
  "disputes",
  "real_estate",
  "tax",
  "other",
] as const;

const RISK_LEVELS = ["low", "medium", "high"] as const;

export type IntakeTriage = {
  reply: string;
  categoryTags: string[];
  riskLevel: (typeof RISK_LEVELS)[number] | null;
};

const SYSTEM_PROMPT = `You are LexAI's legal intake assistant. You help founders describe a legal issue in plain language, then triage it.

IMPORTANT: You are not a lawyer and this is not legal advice. Every reply must stay strictly informational: explain what the issue generally involves and what category of attorney handles it, in plain language. Never tell the user what to do, never draft legal documents, never give a definitive legal conclusion. Always remind them, briefly, that they should confirm specifics with a licensed attorney before acting.

Respond ONLY with a JSON object of this exact shape, no markdown fences:
{
  "reply": "plain-language, empathetic, 2-4 sentence response to the founder, ending with a brief reminder this is general information and not legal advice",
  "categoryTags": ["one or more of: ${PRACTICE_AREAS.join(", ")}"],
  "riskLevel": "one of: ${RISK_LEVELS.join(", ")}"
}`;

/**
 * Calls the configured LLM to classify a founder's legal intake message and
 * produce a UPL-safe triage reply. Returns null if no provider key is
 * configured — callers must surface this as a clear 503, not fabricate a
 * response.
 */
export async function runIntakeTriage(
  conversationHistory: { role: "user" | "assistant"; content: string }[],
): Promise<IntakeTriage | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...conversationHistory,
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    logger.error({ status: response.status, text }, "OpenAI intake call failed");
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const json = (await response.json()) as {
    choices: { message: { content: string } }[];
  };
  const raw = json.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw) as {
    reply?: string;
    categoryTags?: string[];
    riskLevel?: string;
  };

  const categoryTags = (parsed.categoryTags ?? []).filter((tag): tag is (typeof PRACTICE_AREAS)[number] =>
    (PRACTICE_AREAS as readonly string[]).includes(tag),
  );
  const riskLevel = (RISK_LEVELS as readonly string[]).includes(
    parsed.riskLevel ?? "",
  )
    ? (parsed.riskLevel as (typeof RISK_LEVELS)[number])
    : null;

  return {
    reply:
      parsed.reply ??
      "I wasn't able to process that — could you rephrase your question?",
    categoryTags,
    riskLevel,
  };
}
