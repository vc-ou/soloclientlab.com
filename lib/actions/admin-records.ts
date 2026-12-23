"use server";

/**
 * 后台记录与 Series 编排（不写 SQL）。
 * 发布校验在 domains/records 与 lib/record-validation 双保险执行。
 */
import { requireAdmin } from "@/lib/auth";
import { saveRecord, saveSeries } from "@/lib/domains/records";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { encodeFormErrorMessage, getText } from "./shared";
import type { RecordStatus, SeriesStatus } from "@/lib/types";

export async function upsertRecord(formData: FormData) {
  await requireAdmin();

  const id = getText(formData, "id") || undefined;
  const slug = getText(formData, "slug").trim();
  const status = getText(formData, "status") as RecordStatus;

  try {
    await saveRecord({
      id,
      date: getText(formData, "date").trim(),
      series_id: getText(formData, "series_id").trim(),
      title: getText(formData, "title").trim() || undefined,
      scene: getText(formData, "scene").trim(),
      stuck: getText(formData, "stuck").trim(),
      change: getText(formData, "change").trim(),
      result: getText(formData, "result").trim(),
      wrong_call: getText(formData, "wrong_call").trim(),
      tool_link: getText(formData, "tool_link").trim() || undefined,
      status,
      slug
    });
  } catch (error) {
    console.error("Failed to save record:", error);
    const fallbackMessage = "记录保存失败，请检查必填项后重试。";
    const message = error instanceof Error && error.message ? error.message : fallbackMessage;
    redirect(`/admin/content/record/${id ?? "new"}?error=${encodeFormErrorMessage(message)}`);
  }

  revalidatePath("/");
  revalidatePath("/records");
  revalidatePath(`/records/${slug}`);
  revalidatePath("/admin/content");
  revalidatePath("/admin");
  redirect("/admin/content?tab=records");
}

export async function upsertSeries(formData: FormData) {
  await requireAdmin();

  const id = getText(formData, "id") || undefined;
  const sortOrderRaw = getText(formData, "sort_order");
  const sortOrder = Number.parseInt(sortOrderRaw, 10);

  try {
    await saveSeries({
      id,
      code: getText(formData, "code").trim(),
      name: getText(formData, "name").trim(),
      description: getText(formData, "description").trim() || undefined,
      sort_order: Number.isNaN(sortOrder) ? 0 : sortOrder,
      status: (getText(formData, "status") || "active") as SeriesStatus
    });
  } catch (error) {
    console.error("Failed to save series:", error);
    const fallbackMessage = "Series 保存失败，请检查必填项后重试。";
    const message = error instanceof Error && error.message ? error.message : fallbackMessage;
    redirect(`/admin/content/series/${id ?? "new"}?error=${encodeFormErrorMessage(message)}`);
  }

  revalidatePath("/");
  revalidatePath("/admin/content");
  redirect("/admin/content?tab=series");
}
