export const GITHUB_URL = "https://github.com/dnshikhwan/lindung.ai";

export const FOOTER_NOTE =
  "Open source. Synthetic data only. Not a certified product.";

export const hero = {
  headline: "Use AI on your documents without exposing personal data.",
  subline:
    "Lindung replaces IDs, phone numbers, emails and card numbers with tokens before an AI model sees anything. You can restore the real values afterwards, and every access is logged.",
  cta: "View on GitHub",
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

export const principles = [
  {
    title: "Raw data stays home",
    body: "Original values live only in a trusted zone. The AI side receives masked data and nothing else.",
  },
  {
    title: "Local models by default",
    body: "Everything runs on your own machine with free local models, so nothing has to leave it.",
  },
  {
    title: "Every reveal is logged",
    body: "Restoring a real value needs the right role and a written reason, and the access is recorded.",
  },
  {
    title: "Open source",
    body: "The code and the design are public, so you can read how the masking works.",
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
    ...principles.flatMap((p) => [p.title, p.body]),
    ...roadmap.map((r) => r.name),
  ].join("\n");
}
