/**
 * 记录流的领域类型（Series / SceneRecord）。
 * 单独成文件以避免 lib/types.ts 突破 R4 400 行预算。
 */
export type SeriesStatus = "active" | "archived";
export type RecordStatus = "draft" | "published" | "hidden";

export type Series = {
  id: string;
  code: string;
  name: string;
  description?: string;
  sort_order: number;
  status: SeriesStatus;
  created_at: string;
  updated_at: string;
};

export type SceneRecord = {
  id: string;
  date: string;
  series_id: string;
  title?: string;
  scene: string;
  stuck: string;
  change: string;
  result: string;
  wrong_call: string;
  tool_link?: string;
  status: RecordStatus;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type RecordWithSeries = SceneRecord & {
  series_code: string;
  series_name: string;
};
