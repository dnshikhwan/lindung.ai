/** Words that must never appear in visible landing page copy (spec: anti-goals). */
export const FORBIDDEN: { label: string; pattern: RegExp }[] = [
  { label: "demo", pattern: /\bdemo\b/i },
  { label: "try it", pattern: /\btry it\b/i },
  { label: "secure", pattern: /\bsecure\b/i },
  { label: "compliant", pattern: /\bcompliant\b/i },
  { label: "certified", pattern: /\bcertified\b/i },
  { label: "trusted by", pattern: /\btrusted by\b/i },
  { label: "in development", pattern: /\bin development\b/i },
  { label: "guarantee", pattern: /\bguarantee/i },
];
