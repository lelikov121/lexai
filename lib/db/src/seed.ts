import { db, usersTable, lawyerProfilesTable } from "./index";

// One-off seed script for the LexAI lawyer directory. Run with:
//   pnpm --filter @workspace/db exec tsx src/seed.ts
// Idempotent: uses onConflictDoNothing on the synthetic seed user ids.

const seedLawyers = [
  {
    id: "seed_lawyer_1",
    email: "avery.chen@lexai-seed.dev",
    name: "Avery Chen",
    barNumber: "CA-284910",
    state: "California",
    practiceAreas: ["corporate_formation", "contracts", "compliance"],
    yearsExperience: 11,
    rateMin: 250,
    rateMax: 450,
    bio: "Startup counsel focused on entity formation, founder agreements, and seed/Series A financing docs. Former in-house counsel at two YC companies.",
    photoUrl: null,
  },
  {
    id: "seed_lawyer_2",
    email: "priya.nair@lexai-seed.dev",
    name: "Priya Nair",
    barNumber: "NY-119284",
    state: "New York",
    practiceAreas: ["intellectual_property", "contracts"],
    yearsExperience: 8,
    rateMin: 300,
    rateMax: 500,
    bio: "IP attorney handling trademark clearance/registration, software licensing, and SaaS terms of service for early-stage tech companies.",
    photoUrl: null,
  },
  {
    id: "seed_lawyer_3",
    email: "marcus.reid@lexai-seed.dev",
    name: "Marcus Reid",
    barNumber: "TX-778213",
    state: "Texas",
    practiceAreas: ["employment", "compliance", "disputes"],
    yearsExperience: 14,
    rateMin: 275,
    rateMax: 425,
    bio: "Employment law specialist advising on offer letters, contractor classification, handbooks, and workplace dispute resolution.",
    photoUrl: null,
  },
  {
    id: "seed_lawyer_4",
    email: "sofia.delgado@lexai-seed.dev",
    name: "Sofia Delgado",
    barNumber: "FL-556291",
    state: "Florida",
    practiceAreas: ["real_estate", "contracts", "tax"],
    yearsExperience: 17,
    rateMin: 200,
    rateMax: 375,
    bio: "Commercial real estate and tax attorney supporting lease negotiations, office buildouts, and multi-state tax structuring for growing companies.",
    photoUrl: null,
  },
  {
    id: "seed_lawyer_5",
    email: "daniel.okafor@lexai-seed.dev",
    name: "Daniel Okafor",
    barNumber: "IL-334187",
    state: "Illinois",
    practiceAreas: ["disputes", "contracts", "corporate_formation"],
    yearsExperience: 6,
    rateMin: 175,
    rateMax: 300,
    bio: "Litigation and contract-dispute attorney representing early-stage founders in vendor, partnership, and cap-table disagreements.",
    photoUrl: null,
  },
  {
    id: "seed_lawyer_6",
    email: "helena.wu@lexai-seed.dev",
    name: "Helena Wu",
    barNumber: "WA-902174",
    state: "Washington",
    practiceAreas: ["tax", "compliance", "corporate_formation"],
    yearsExperience: 20,
    rateMin: 350,
    rateMax: 600,
    bio: "Tax and regulatory compliance counsel for venture-backed startups navigating multi-state sales tax, equity compensation, and board governance.",
    photoUrl: null,
  },
];

async function main() {
  for (const seed of seedLawyers) {
    await db
      .insert(usersTable)
      .values({
        id: seed.id,
        email: seed.email,
        name: seed.name,
        role: "lawyer",
      })
      .onConflictDoNothing();

    await db
      .insert(lawyerProfilesTable)
      .values({
        userId: seed.id,
        barNumber: seed.barNumber,
        state: seed.state,
        practiceAreas: seed.practiceAreas,
        yearsExperience: seed.yearsExperience,
        rateMin: seed.rateMin,
        rateMax: seed.rateMax,
        bio: seed.bio,
        photoUrl: seed.photoUrl,
        verified: true,
        ratingAvg: 4.2 + Math.random() * 0.7,
      })
      .onConflictDoNothing();
  }

  console.log(`Seeded ${seedLawyers.length} verified lawyers.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
