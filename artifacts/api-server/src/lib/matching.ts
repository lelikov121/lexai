import type { LawyerProfile } from "@workspace/db";

/**
 * Weighted compatibility score between a founder's intake conversation and
 * a candidate lawyer, scaled 0-100.
 *
 * Weights: practice-area overlap with the conversation's category tags
 * matters most (attorneys must actually handle the issue), then budget
 * fit, then experience/rating as a tie-breaker.
 */
export function scoreLawyerMatch(params: {
  lawyer: LawyerProfile;
  categoryTags: string[];
  budgetMin: number | null;
  budgetMax: number | null;
}): number {
  const { lawyer, categoryTags, budgetMin, budgetMax } = params;

  const AREA_WEIGHT = 55;
  const BUDGET_WEIGHT = 25;
  const EXPERIENCE_WEIGHT = 10;
  const RATING_WEIGHT = 10;

  // Practice area overlap: fraction of the founder's tags this lawyer covers.
  let areaScore = 0;
  if (categoryTags.length > 0) {
    const overlap = categoryTags.filter((tag) =>
      lawyer.practiceAreas.includes(tag),
    ).length;
    areaScore = overlap / categoryTags.length;
  } else {
    areaScore = 0.5; // no tags yet — neutral
  }

  // Budget fit: how much the lawyer's rate range overlaps the founder's.
  let budgetScore = 0.5; // neutral if no founder budget on file
  if (budgetMin != null && budgetMax != null) {
    const overlapLow = Math.max(lawyer.rateMin, budgetMin);
    const overlapHigh = Math.min(lawyer.rateMax, budgetMax);
    if (overlapHigh >= overlapLow) {
      budgetScore = 1;
    } else {
      // Distance between the ranges, normalized against the founder's budget span.
      const gap = overlapLow - overlapHigh;
      const span = Math.max(budgetMax - budgetMin, 1);
      budgetScore = Math.max(0, 1 - gap / span);
    }
  }

  const experienceScore = Math.min(lawyer.yearsExperience / 15, 1);
  const ratingScore = Math.min(lawyer.ratingAvg / 5, 1);

  const total =
    areaScore * AREA_WEIGHT +
    budgetScore * BUDGET_WEIGHT +
    experienceScore * EXPERIENCE_WEIGHT +
    ratingScore * RATING_WEIGHT;

  return Math.round(total * 10) / 10;
}
