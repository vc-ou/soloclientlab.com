/**
 * Record 发布校验（前后端共用，纯函数，无服务端依赖）。
 * 对应 ENGINEERING-SPEC-records-and-dashboard-2026-12-23.md §5。
 */
import type { RecordStatus } from "@/lib/types";

export const RECORD_REQUIRED_FIELDS = ["scene", "stuck", "change", "result", "wrong_call"] as const;
export type RecordField = (typeof RECORD_REQUIRED_FIELDS)[number];

export const RECORD_FIELD_LABELS: Record<RecordField, string> = {
  scene: "Scene",
  stuck: "Stuck",
  change: "Change",
  result: "Result",
  wrong_call: "Wrong call"
};

export type RecordValidationInput = {
  status: RecordStatus;
  scene?: string;
  stuck?: string;
  change?: string;
  result?: string;
  wrong_call?: string;
};

export type RecordValidation = {
  ok: boolean;
  errors: string[];
  missingFields: RecordField[];
  noNumberWarning: boolean;
};

export function hasNumber(value: string) {
  return /[0-9]/.test(value);
}

export function validateRecord(input: RecordValidationInput): RecordValidation {
  const values: Record<RecordField, string> = {
    scene: (input.scene ?? "").trim(),
    stuck: (input.stuck ?? "").trim(),
    change: (input.change ?? "").trim(),
    result: (input.result ?? "").trim(),
    wrong_call: (input.wrong_call ?? "").trim()
  };

  const missingFields = RECORD_REQUIRED_FIELDS.filter((field) => !values[field]);
  const errors: string[] = [];

  if (input.status === "published") {
    if (!values.wrong_call) {
      errors.push("必须写可能误判之处");
    }
    for (const field of RECORD_REQUIRED_FIELDS) {
      if (field !== "wrong_call" && !values[field]) {
        errors.push(`${RECORD_FIELD_LABELS[field]} 不能为空`);
      }
    }
  }

  const noNumberWarning = input.status === "published" && Boolean(values.result) && !hasNumber(values.result);

  return {
    ok: errors.length === 0,
    errors,
    missingFields,
    noNumberWarning
  };
}

export function slugifyRecord(date: string, seed: string) {
  const slugSeed = seed
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10);
  return slugSeed ? `${day}-${slugSeed}` : day;
}
