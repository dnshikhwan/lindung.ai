import type { Account, AuditEntry, Doc, Question, Sample, State } from "./types";

/** Token -> synthetic raw value. Never shown unless revealed by an OFFICER. */
export const VAULT: Record<string, string> = {
  "[NRIC_7F3A91]": "900101-14-5678",
  "[PHONE_2C44D0]": "012-345 6789",
  "[EMAIL_9A12BC]": "account.holder@example.test",
  "[CARD_B81E05]": "4111 1111 1111 1111",

  "[NRIC_4D8E21]": "850719-10-4321",
  "[PHONE_6E19A4]": "017-890 1234",
  "[EMAIL_3F77C2]": "patient.records@example.test",

  "[NRIC_9C21B6]": "941103-08-2468",
  "[PHONE_1A85F3]": "019-222 8765",
  "[CARD_5D40E9]": "4000 0000 0000 0002",
};

export const SAMPLES: Sample[] = [
  {
    id: "sample-dispute",
    name: "Card dispute — case 4018.pdf",
    outcome: "indexed",
    segments: [
      { text: "Case 4018 summary: Cardholder with NRIC " },
      { token: "[NRIC_7F3A91]", type: "NRIC" },
      { text: " reported an unrecognised RM 420.00 charge on card " },
      { token: "[CARD_B81E05]", type: "CARD" },
      { text: ". Follow-up phone is " },
      { token: "[PHONE_2C44D0]", type: "PHONE" },
      { text: " and statement email is " },
      { token: "[EMAIL_9A12BC]", type: "EMAIL" },
      { text: ". Card was frozen on 9 December." },
    ],
  },
  {
    id: "sample-clinic",
    name: "Clinic intake summary — Oct.pdf",
    outcome: "indexed",
    segments: [
      { text: "Outpatient intake record for NRIC " },
      { token: "[NRIC_4D8E21]", type: "NRIC" },
      { text: ". Next-of-kin contact is " },
      { token: "[PHONE_6E19A4]", type: "PHONE" },
      { text: " and discharge copy requested at " },
      { token: "[EMAIL_3F77C2]", type: "EMAIL" },
      { text: ". Follow-up scheduled in 14 days." },
    ],
  },
  {
    id: "sample-claim",
    name: "Motor claim statement — KL-882.pdf",
    outcome: "indexed",
    segments: [
      { text: "Claim KL-882 filed by policyholder NRIC " },
      { token: "[NRIC_9C21B6]", type: "NRIC" },
      { text: " for windscreen replacement (RM 1,150.00). Contact number " },
      { token: "[PHONE_1A85F3]", type: "PHONE" },
      { text: ". Excess settled via card " },
      { token: "[CARD_5D40E9]", type: "CARD" },
      { text: "." },
    ],
  },
  {
    id: "sample-scan",
    name: "Scanned receipt — 2026-11-04.pdf",
    outcome: "needs_review",
    segments: [],
    reason: "Low scan quality on page 2. Manual review required before indexing.",
  },
  {
    id: "sample-locked",
    name: "Encrypted export — Q3.pdf",
    outcome: "failed",
    segments: [],
    reason: "File is password-protected and could not be extracted.",
  },
];

export const QUESTIONS: Question[] = [
  {
    id: "q-dispute",
    text: "Which card and contact details are linked to case 4018?",
    sourceSampleId: "sample-dispute",
    answer: [
      { text: "Case 4018 covers a RM 420.00 charge on card " },
      { token: "[CARD_B81E05]", type: "CARD" },
      { text: " for NRIC " },
      { token: "[NRIC_7F3A91]", type: "NRIC" },
      { text: ". Follow-up phone is " },
      { token: "[PHONE_2C44D0]", type: "PHONE" },
      { text: " and email is " },
      { token: "[EMAIL_9A12BC]", type: "EMAIL" },
      { text: "." },
    ],
  },
  {
    id: "q-clinic",
    text: "Where should the October clinic discharge copy be sent?",
    sourceSampleId: "sample-clinic",
    answer: [
      { text: "For patient NRIC " },
      { token: "[NRIC_4D8E21]", type: "NRIC" },
      { text: ", send the discharge copy to " },
      { token: "[EMAIL_3F77C2]", type: "EMAIL" },
      { text: ". Next-of-kin contact is " },
      { token: "[PHONE_6E19A4]", type: "PHONE" },
      { text: "." },
    ],
  },
  {
    id: "q-claim",
    text: "How was the excess paid on motor claim KL-882?",
    sourceSampleId: "sample-claim",
    answer: [
      { text: "Policyholder NRIC " },
      { token: "[NRIC_9C21B6]", type: "NRIC" },
      { text: " settled the excess on claim KL-882 using card " },
      { token: "[CARD_5D40E9]", type: "CARD" },
      { text: " (contact " },
      { token: "[PHONE_1A85F3]", type: "PHONE" },
      { text: ")." },
    ],
  },
  {
    id: "q-none",
    text: "What are the payroll bank details for December?",
    sourceSampleId: null,
    answer: [
      { text: "No matching document was found in this workspace." },
    ],
  },
];

const SEED_ACCOUNTS: Account[] = [
  {
    id: "acc-analyst",
    name: "Faridah Rahman",
    role: "ANALYST",
    addedAt: "2026-12-09T09:00:00.000Z",
  },
  {
    id: "acc-officer",
    name: "Amirul Hakim",
    role: "OFFICER",
    addedAt: "2026-12-09T09:05:00.000Z",
  },
  {
    id: "acc-auditor",
    name: "Mei Ling Tan",
    role: "AUDITOR",
    addedAt: "2026-12-09T09:10:00.000Z",
  },
  {
    id: "acc-admin",
    name: "Kavitha Nair",
    role: "ADMIN",
    addedAt: "2026-12-09T09:15:00.000Z",
  },
];

const SEED_DOCS: Doc[] = [
  {
    id: "doc-1",
    name: SAMPLES[0].name,
    status: "indexed",
    addedAt: "2026-12-10T08:30:00.000Z",
    segments: SAMPLES[0].segments,
    sampleId: SAMPLES[0].id,
  },
  {
    id: "doc-2",
    name: SAMPLES[1].name,
    status: "indexed",
    addedAt: "2026-12-10T09:15:00.000Z",
    segments: SAMPLES[1].segments,
    sampleId: SAMPLES[1].id,
  },
  {
    id: "doc-3",
    name: SAMPLES[2].name,
    status: "indexed",
    addedAt: "2026-12-11T10:00:00.000Z",
    segments: SAMPLES[2].segments,
    sampleId: SAMPLES[2].id,
  },
  {
    id: "doc-4",
    name: SAMPLES[3].name,
    status: "needs_review",
    addedAt: "2026-12-11T11:20:00.000Z",
    segments: SAMPLES[3].segments,
    reason: SAMPLES[3].reason,
    sampleId: SAMPLES[3].id,
  },
  {
    id: "doc-5",
    name: SAMPLES[4].name,
    status: "failed",
    addedAt: "2026-12-11T14:05:00.000Z",
    segments: SAMPLES[4].segments,
    reason: SAMPLES[4].reason,
    sampleId: SAMPLES[4].id,
  },
];

const SEED_AUDIT: AuditEntry[] = [
  {
    id: "aud-1",
    at: "2026-12-10T08:25:00.000Z",
    userName: "Kavitha Nair",
    role: "ADMIN",
    action: "USER_ADDED",
    reason: "Amirul Hakim (OFFICER)",
  },
  {
    id: "aud-2",
    at: "2026-12-10T08:30:00.000Z",
    userName: "Faridah Rahman",
    role: "ANALYST",
    action: "UPLOAD",
    documentName: SAMPLES[0].name,
  },
  {
    id: "aud-3",
    at: "2026-12-10T09:15:00.000Z",
    userName: "Faridah Rahman",
    role: "ANALYST",
    action: "UPLOAD",
    documentName: SAMPLES[1].name,
  },
  {
    id: "aud-4",
    at: "2026-12-11T10:12:00.000Z",
    userName: "Faridah Rahman",
    role: "ANALYST",
    action: "ASK",
    documentName: SAMPLES[0].name,
  },
  {
    id: "aud-5",
    at: "2026-12-11T10:45:00.000Z",
    userName: "Amirul Hakim",
    role: "OFFICER",
    action: "REVEAL",
    documentName: SAMPLES[0].name,
    reason: "Customer dispute callback",
  },
  {
    id: "aud-6",
    at: "2026-12-11T15:00:00.000Z",
    userName: "Mei Ling Tan",
    role: "AUDITOR",
    action: "LOGIN",
  },
];

export const seedState: State = {
  workspace: "Syarikat Contoh Sdn Bhd",
  accounts: SEED_ACCOUNTS,
  currentId: SEED_ACCOUNTS[0].id,
  docs: SEED_DOCS,
  audit: SEED_AUDIT,
};
