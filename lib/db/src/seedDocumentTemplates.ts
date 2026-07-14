import { db, documentTemplatesTable } from "./index";
import type { DocumentTemplateField } from "./schema/documentTemplates";

// One-off seed script for the LexAI document template library. Run with:
//   pnpm --filter @workspace/db exec tsx src/seedDocumentTemplates.ts
// Idempotent-ish: clears and re-inserts every run (templates have no
// founder-owned data attached until a Document references them).

const founderField: DocumentTemplateField = {
  key: "founderCompanyName",
  label: "Your company name",
  type: "text",
  required: true,
};

const templates: {
  name: string;
  category: string;
  description: string;
  fields: DocumentTemplateField[];
  bodyTemplate: string;
}[] = [
  {
    name: "Mutual Non-Disclosure Agreement",
    category: "contracts",
    description:
      "A standard mutual NDA to protect confidential information shared between your company and another party.",
    fields: [
      founderField,
      { key: "counterpartyName", label: "Other party's name", type: "text", required: true },
      { key: "effectiveDate", label: "Effective date", type: "date", required: true },
      { key: "purpose", label: "Purpose of disclosure", type: "textarea", required: true },
      { key: "governingState", label: "Governing state law", type: "text", required: true },
    ],
    bodyTemplate: `MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into as of {{effectiveDate}} by and between {{founderCompanyName}} ("Company") and {{counterpartyName}} ("Counterparty"), collectively the "Parties."

1. PURPOSE
The Parties wish to explore {{purpose}} and, in connection with this purpose, each Party may disclose certain confidential information to the other.

2. CONFIDENTIAL INFORMATION
Each Party agrees to hold the other's Confidential Information in strict confidence and not disclose it to any third party without prior written consent, except as required by law.

3. TERM
This Agreement remains in effect for two (2) years from the Effective Date unless terminated earlier by mutual written consent.

4. GOVERNING LAW
This Agreement shall be governed by the laws of the State of {{governingState}}.

5. NO LICENSE
Nothing in this Agreement grants either Party any rights to the other's intellectual property beyond what is necessary to evaluate the stated purpose.

IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.

{{founderCompanyName}}                         {{counterpartyName}}
By: _______________________                    By: _______________________`,
  },
  {
    name: "Employment Offer Letter",
    category: "employment",
    description:
      "A straightforward offer letter template covering role, compensation, and at-will employment terms.",
    fields: [
      founderField,
      { key: "candidateName", label: "Candidate's full name", type: "text", required: true },
      { key: "jobTitle", label: "Job title", type: "text", required: true },
      { key: "startDate", label: "Start date", type: "date", required: true },
      { key: "annualSalary", label: "Annual salary", type: "text", required: true },
      { key: "reportingManager", label: "Reports to", type: "text", required: true },
    ],
    bodyTemplate: `EMPLOYMENT OFFER LETTER

Dear {{candidateName}},

On behalf of {{founderCompanyName}}, I am pleased to offer you the position of {{jobTitle}}, reporting to {{reportingManager}}, with a proposed start date of {{startDate}}.

COMPENSATION
Your starting annual salary will be {{annualSalary}}, paid in accordance with the Company's standard payroll practices, subject to applicable withholdings.

AT-WILL EMPLOYMENT
Your employment with the Company is "at will," meaning either you or the Company may terminate the employment relationship at any time, with or without cause or notice.

BENEFITS
You will be eligible to participate in the Company's benefit plans in accordance with the terms of those plans, as may be amended from time to time.

We are excited about the possibility of you joining {{founderCompanyName}}. Please sign and return this letter to confirm your acceptance.

Sincerely,
{{founderCompanyName}}

Accepted: _______________________  Date: _______________`,
  },
  {
    name: "Freelancer / Contractor Agreement",
    category: "contracts",
    description:
      "An independent contractor agreement covering scope of work, payment terms, and IP assignment.",
    fields: [
      founderField,
      { key: "contractorName", label: "Contractor's name", type: "text", required: true },
      { key: "scopeOfWork", label: "Scope of work", type: "textarea", required: true },
      { key: "paymentTerms", label: "Payment terms (e.g. $X per hour, net 30)", type: "text", required: true },
      { key: "startDate", label: "Start date", type: "date", required: true },
    ],
    bodyTemplate: `INDEPENDENT CONTRACTOR AGREEMENT

This Agreement is made as of {{startDate}} between {{founderCompanyName}} ("Company") and {{contractorName}} ("Contractor").

1. SERVICES
Contractor agrees to perform the following services: {{scopeOfWork}}.

2. PAYMENT
Company shall pay Contractor according to the following terms: {{paymentTerms}}.

3. INDEPENDENT CONTRACTOR STATUS
Contractor is an independent contractor, not an employee of the Company, and is responsible for their own taxes, insurance, and benefits.

4. INTELLECTUAL PROPERTY
All work product created by Contractor in the course of performing the Services shall be deemed a "work made for hire" and shall be owned exclusively by the Company.

5. CONFIDENTIALITY
Contractor agrees to keep confidential all non-public information disclosed by the Company during the engagement.

{{founderCompanyName}}                         {{contractorName}}
By: _______________________                    By: _______________________`,
  },
  {
    name: "Basic Services Agreement",
    category: "contracts",
    description:
      "A general-purpose services agreement for engaging a vendor or service provider.",
    fields: [
      founderField,
      { key: "providerName", label: "Service provider's name", type: "text", required: true },
      { key: "servicesDescription", label: "Description of services", type: "textarea", required: true },
      { key: "fees", label: "Fees", type: "text", required: true },
      { key: "termLength", label: "Term length (e.g. 12 months)", type: "text", required: true },
    ],
    bodyTemplate: `SERVICES AGREEMENT

This Services Agreement is entered into between {{founderCompanyName}} ("Client") and {{providerName}} ("Provider").

1. SERVICES
Provider agrees to provide the following services to Client: {{servicesDescription}}.

2. FEES
Client agrees to pay Provider the following fees: {{fees}}.

3. TERM
This Agreement shall remain in effect for {{termLength}}, unless terminated earlier in accordance with this Agreement.

4. TERMINATION
Either party may terminate this Agreement upon thirty (30) days' written notice to the other party.

5. LIMITATION OF LIABILITY
Neither party shall be liable to the other for any indirect, incidental, or consequential damages arising out of this Agreement.

{{founderCompanyName}}                         {{providerName}}
By: _______________________                    By: _______________________`,
  },
  {
    name: "LLC Formation Checklist",
    category: "corporate_formation",
    description:
      "A checklist-style document outlining the key steps and decisions for forming an LLC. Not a substitute for state filing — route entity-type decisions to attorney review.",
    fields: [
      founderField,
      { key: "state", label: "State of formation", type: "text", required: true },
      { key: "registeredAgent", label: "Registered agent name", type: "text", required: true },
      { key: "members", label: "Member names and ownership %", type: "textarea", required: true },
    ],
    bodyTemplate: `LLC FORMATION CHECKLIST — {{founderCompanyName}}

State of Formation: {{state}}
Registered Agent: {{registeredAgent}}

MEMBERS AND OWNERSHIP
{{members}}

CHECKLIST
[ ] Confirm entity type (LLC vs. C-corp vs. S-corp) with a licensed attorney — this decision has significant downstream tax and fundraising implications and should not be made without professional review.
[ ] File Articles of Organization with the {{state}} Secretary of State.
[ ] Draft and execute an Operating Agreement among members.
[ ] Obtain a Federal EIN from the IRS.
[ ] Open a dedicated business bank account.
[ ] Register for state and local business licenses as applicable.
[ ] Set up a cap table / ownership ledger.
[ ] Review initial tax elections (e.g. default LLC taxation vs. S-corp election) with your attorney or accountant.

This checklist is general information only and does not constitute legal advice. Formation decisions should be finalized with a licensed attorney familiar with your specific situation.`,
  },
];

async function main() {
  await db.delete(documentTemplatesTable);
  for (const t of templates) {
    await db.insert(documentTemplatesTable).values(t);
  }
  console.log(`Seeded ${templates.length} document templates.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
