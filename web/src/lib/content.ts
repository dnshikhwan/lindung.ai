export const GITHUB_URL = "https://github.com/dnshikhwan/lindung.ai";

export const FOOTER_NOTE =
  "Open source. Synthetic data only. Not a certified product.";

export const hero = {
  headline: "Use AI on your documents without exposing personal data.",
  subline:
    "Lindung replaces IDs, phone numbers, emails and card numbers with tokens before an AI model sees anything. You can restore the real values afterwards, and every access is logged.",
  cta: "Sign up",
};

export const problem = {
  title: "Real documents carry real personal data",
  body: "AI assistants are most useful on real documents, and real documents contain personal data. Sending customer records, ID numbers and card numbers to an AI service puts that data in places you do not control: prompts, logs and third-party servers.",
};

export const steps: { title: "Mask" | "Ask" | "Restore"; body: string }[] = [
  {
    title: "Mask",
    body: "Lindung finds IDs, phone numbers, emails and card numbers in your documents and swaps each one for a token.",
  },
  {
    title: "Ask",
    body: "The AI works only with the masked text. It answers questions and summarises, without ever seeing the real values.",
  },
  {
    title: "Restore",
    body: "Authorised people can restore the real values in an answer. Each restore needs a reason and is written to an audit log.",
  },
];

export const example = {
  before:
    "Customer NRIC 900101-14-5678 called from 012-345 6789 about card 4111 1111 1111 1111",
  after:
    "Customer NRIC [NRIC_7F3A91] called from [PHONE_2C44D0] about card [CARD_B81E05]",
};

export const actions: {
  pose: "mask" | "ask" | "restore";
  label: "Mask" | "Ask" | "Restore";
  split: number;
  says: string;
}[] = [
  { pose: "mask", label: "Mask", split: 0, says: "Done. Three values are now tokens." },
  { pose: "ask", label: "Ask", split: 0, says: "Who called? [PHONE_2C44D0] called about [CARD_B81E05]." },
  { pose: "restore", label: "Restore", split: 100, says: "Restored for an officer. Reason logged: customer dispute." },
];

export const greeting = "Hi, I'm Lindung. Pick a step and watch.";

export const preview = {
  title: "One place for your documents",
  body: "A preview of the workspace prototype. The values shown are sample data.",
  rows: [
    ["Call notes, March", "Indexed", "7"],
    ["Card dispute form", "Masked", "4"],
    ["Scanned letter", "Needs review", "–"],
  ],
};

export const dataHandling = {
  title: "How your data is handled",
  zones: [
    {
      title: "Stays in the trusted zone",
      items: ["Your original files", "Real values, stored encrypted", "The record of who restored what"],
    },
    {
      title: "Reaches the AI side",
      items: ["Masked text only, to a local model by default", "Tokens such as [NRIC_7F3A91]", "Your question, with its values masked"],
    },
  ],
};

export const faq = [
  { q: "What does Lindung detect?", a: "IDs, phone numbers, emails and card numbers. It does not detect everything, so review documents that matter." },
  { q: "Which AI model does it use?", a: "Local models by default, so documents can stay on your own machine." },
  { q: "Who can see real values?", a: "Only people with the right role, and each restore needs a written reason." },
  {
    q: "Can I use it today?",
    a: "You can sign up and click through the prototype on sample data today. The backend services are still planned, so do not put real customer data into it.",
  },
];

export const roadmap: { name: string; status: "done" | "planned" }[] = [
  { name: "Design", status: "done" },
  { name: "Foundation", status: "planned" },
  { name: "Masking core", status: "planned" },
  { name: "Extraction", status: "planned" },
  { name: "Ingestion pipeline", status: "planned" },
  { name: "RAG", status: "planned" },
  { name: "Roles and reveal", status: "planned" },
  { name: "App UI", status: "planned" },
];

/** Every user-visible string except the footer note, joined for copy checks. */
export function allCopy(): string {
  return [
    hero.headline,
    hero.subline,
    hero.cta,
    problem.title,
    problem.body,
    ...steps.flatMap((s) => [s.title, s.body]),
    example.before,
    example.after,
    greeting,
    ...actions.flatMap((a) => [a.label, a.says]),
    preview.title,
    preview.body,
    ...preview.rows.flat(),
    dataHandling.title,
    ...dataHandling.zones.flatMap((z) => [z.title, ...z.items]),
    ...faq.flatMap((f) => [f.q, f.a]),
    ...roadmap.map((r) => r.name),
  ].join("\n");
}
