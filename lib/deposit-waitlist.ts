/**
 * security-deposit-demand-letter waitlist 的专属字段（T-20261216-001 硬约束 #3）。
 * 只影响这一个 waitlist slug；其他 slug 的字段与文案不变。
 */

export const SECURITY_DEPOSIT_SLUG = "security-deposit-demand-letter";

export const usStates = [
  { code: "AL", name: "Alabama" },
  { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" },
  { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" },
  { code: "DE", name: "Delaware" },
  { code: "DC", name: "District of Columbia" },
  { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" },
  { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" },
  { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" },
  { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" },
  { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" },
  { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" },
  { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" },
  { code: "WY", name: "Wyoming" }
] as const;

export const securityDepositStuckSteps = [
  { value: "write_back", label: "Not sure what to write back" },
  { value: "deadline", label: "Not sure which state deadline or notice rule applies to my dates" },
  { value: "next_step", label: "Not sure what to send next, or when" },
  { value: "other", label: "Something else" }
] as const;

export type SecurityDepositStuckStep = (typeof securityDepositStuckSteps)[number]["value"];

const STATE_CODES = new Set<string>(usStates.map((state) => state.code));
const STUCK_STEPS = new Set<string>(securityDepositStuckSteps.map((step) => step.value));

export function isUsStateCode(value: string): boolean {
  return STATE_CODES.has(value);
}

export function isStuckStep(value: string): boolean {
  return STUCK_STEPS.has(value);
}

/** "$1,850" / "1850.50" → "1850" / "1850.5"；非法或负数返回 null。 */
export function normalizeAmount(raw: string): string | null {
  const cleaned = raw.trim().replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return null;
  return String(value);
}

/** waitlists.note 的结构化内容（read_leads.mjs 能读回）。 */
export function buildSecurityDepositNote(input: { state: string; amount: string; stuckStep: string }): string {
  return `state=${input.state} | amount=${input.amount} | stuck_step=${input.stuckStep}`;
}
