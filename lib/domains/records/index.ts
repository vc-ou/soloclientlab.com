/**
 * records 域入口（Series / 场景记录）。
 * 只经此处对外暴露；所有 SQL 通过 lib/platform 访问（BOUNDARIES R1）。
 * 无 DATABASE_URL 时公开读取禁用，不造数据充当真值。
 */
import { randomUUID } from "node:crypto";
import { unstable_cache, revalidateTag } from "next/cache";
import { hasDatabaseUrl } from "@/lib/env";
import {
  ADMIN_DB_TIMEOUT_MS,
  ensureRecordsTables,
  getReadSql,
  getWriteSql,
  mapRecordRow,
  mapSeriesRow,
  readWithRetry,
  RecordRow,
  SeriesRow,
  withTimeout
} from "@/lib/platform";
import { validateRecord } from "@/lib/record-validation";
import type { RecordStatus, RecordWithSeries, SceneRecord, Series, SeriesStatus } from "@/lib/types";

type JoinedRecordRow = RecordRow & { series_code: string; series_name: string };

const JOINED_COLUMNS = (sql: ReturnType<typeof getReadSql>) => sql`
  r.id, r.date, r.series_id, r.title, r.scene, r.stuck, r.change, r.result,
  r.wrong_call, r.tool_link, r.status, r.slug, r.created_at, r.updated_at,
  s.code as series_code, s.name as series_name
`;

function toRecordWithSeries(row: JoinedRecordRow): RecordWithSeries {
  return {
    ...mapRecordRow(row),
    series_code: row.series_code,
    series_name: row.series_name
  };
}

async function readPublicRecords(seriesCode?: string): Promise<RecordWithSeries[]> {
  if (!hasDatabaseUrl()) return [];

  const sql = getReadSql();
  const rows = await readWithRetry(
    "Public records read",
    () => seriesCode && seriesCode !== "all"
      ? withTimeout(sql<JoinedRecordRow[]>`
          select ${JOINED_COLUMNS(sql)}
          from records r
          join series s on s.id = r.series_id
          where r.status = 'published' and s.status = 'active' and s.code = ${seriesCode}
          order by r.date desc, r.created_at desc
        `, ADMIN_DB_TIMEOUT_MS)
      : withTimeout(sql<JoinedRecordRow[]>`
          select ${JOINED_COLUMNS(sql)}
          from records r
          join series s on s.id = r.series_id
          where r.status = 'published' and s.status = 'active'
          order by r.date desc, r.created_at desc
        `, ADMIN_DB_TIMEOUT_MS)
  );

  return rows.map(toRecordWithSeries);
}

const getCachedAllPublicRecords = unstable_cache(
  async () => readPublicRecords(),
  ["public-records", "all"],
  { tags: ["public-records"], revalidate: 300 }
);

function getCachedSeriesPublicRecords(seriesCode: string) {
  return unstable_cache(
    async () => readPublicRecords(seriesCode),
    ["public-records", seriesCode],
    { tags: ["public-records"], revalidate: 300 }
  )();
}

export async function getPublicRecords(seriesCode?: string): Promise<RecordWithSeries[]> {
  if (seriesCode && seriesCode !== "all") {
    return getCachedSeriesPublicRecords(seriesCode);
  }
  return getCachedAllPublicRecords();
}

export async function getPublicRecordBySlug(slug: string): Promise<RecordWithSeries | null> {
  if (!hasDatabaseUrl()) return null;

  const sql = getReadSql();
  const rows = await readWithRetry(
    "Public record by slug read",
    () => withTimeout(sql<JoinedRecordRow[]>`
      select ${JOINED_COLUMNS(sql)}
      from records r
      join series s on s.id = r.series_id
      where r.slug = ${slug} and r.status = 'published' and s.status = 'active'
      limit 1
    `, ADMIN_DB_TIMEOUT_MS)
  );

  return rows[0] ? toRecordWithSeries(rows[0]) : null;
}

export async function getPublicSeries(): Promise<Series[]> {
  if (!hasDatabaseUrl()) return [];

  const sql = getReadSql();
  const rows = await readWithRetry(
    "Public series read",
    () => withTimeout(sql<SeriesRow[]>`
      select * from series where status = 'active' order by sort_order asc, code asc
    `, ADMIN_DB_TIMEOUT_MS)
  );

  return rows.map(mapSeriesRow);
}

export async function getAdminRecords(): Promise<RecordWithSeries[]> {
  if (!hasDatabaseUrl()) return [];

  const sql = getReadSql();
  const rows = await readWithRetry(
    "Admin records read",
    () => withTimeout(sql<JoinedRecordRow[]>`
      select ${JOINED_COLUMNS(sql)}
      from records r
      left join series s on s.id = r.series_id
      order by r.date desc, r.created_at desc
    `, ADMIN_DB_TIMEOUT_MS)
  );

  return rows.map(toRecordWithSeries);
}

export async function getAdminRecordById(id: string): Promise<SceneRecord | null> {
  if (!hasDatabaseUrl()) return null;

  const sql = getReadSql();
  const rows = await readWithRetry(
    "Admin record by id read",
    () => withTimeout(sql<RecordRow[]>`
      select * from records where id = ${id} limit 1
    `, ADMIN_DB_TIMEOUT_MS)
  );

  return rows[0] ? mapRecordRow(rows[0]) : null;
}

export async function getAdminSeries(): Promise<Series[]> {
  if (!hasDatabaseUrl()) return [];

  const sql = getReadSql();
  const rows = await readWithRetry(
    "Admin series read",
    () => withTimeout(sql<SeriesRow[]>`
      select * from series order by sort_order asc, code asc
    `, ADMIN_DB_TIMEOUT_MS)
  );

  return rows.map(mapSeriesRow);
}

export type SaveRecordInput = {
  id?: string;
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
};

export async function saveRecord(input: SaveRecordInput): Promise<string> {
  const validation = validateRecord(input);
  if (!validation.ok) {
    throw new Error(validation.errors.join("；"));
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    throw new Error("date 必须为 YYYY-MM-DD");
  }
  if (!input.slug.trim()) {
    throw new Error("slug 不能为空");
  }
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL 未配置，无法写入记录（本地快照不是真值源）");
  }

  await ensureRecordsTables();
  const sql = getWriteSql();
  const now = new Date().toISOString();
  const duplicate = await sql<{ id: string }[]>`
    select id from records where slug = ${input.slug} and id <> ${input.id ?? ""} limit 1
  `;
  if (duplicate.length) throw new Error("Slug must be unique");

  const id = input.id || randomUUID();
  if (input.id) {
    const existing = await sql<{ id: string }[]>`select id from records where id = ${input.id} limit 1`;
    if (!existing.length) throw new Error("Record not found");
    await sql`
      update records
      set
        date = ${input.date},
        series_id = ${input.series_id},
        title = ${input.title ?? null},
        scene = ${input.scene},
        stuck = ${input.stuck},
        change = ${input.change},
        result = ${input.result},
        wrong_call = ${input.wrong_call},
        tool_link = ${input.tool_link ?? null},
        status = ${input.status},
        slug = ${input.slug},
        updated_at = ${now}
      where id = ${input.id}
    `;
  } else {
    await sql`
      insert into records (
        id, date, series_id, title, scene, stuck, change, result, wrong_call,
        tool_link, status, slug, created_at, updated_at
      ) values (
        ${id}, ${input.date}, ${input.series_id}, ${input.title ?? null},
        ${input.scene}, ${input.stuck}, ${input.change}, ${input.result}, ${input.wrong_call},
        ${input.tool_link ?? null}, ${input.status}, ${input.slug}, ${now}, ${now}
      )
    `;
  }

  revalidateTag("public-records", "max");
  return id;
}

export type SaveSeriesInput = {
  id?: string;
  code: string;
  name: string;
  description?: string;
  sort_order: number;
  status: SeriesStatus;
};

export async function saveSeries(input: SaveSeriesInput): Promise<string> {
  if (!input.code.trim() || !input.name.trim()) {
    throw new Error("Series code 与 name 不能为空");
  }
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL 未配置，无法写入 Series（本地快照不是真值源）");
  }

  await ensureRecordsTables();
  const sql = getWriteSql();
  const now = new Date().toISOString();
  const duplicate = await sql<{ id: string }[]>`
    select id from series where code = ${input.code} and id <> ${input.id ?? ""} limit 1
  `;
  if (duplicate.length) throw new Error("Series code must be unique");

  const id = input.id || randomUUID();
  if (input.id) {
    const existing = await sql<{ id: string }[]>`select id from series where id = ${input.id} limit 1`;
    if (!existing.length) throw new Error("Series not found");
    await sql`
      update series
      set code = ${input.code}, name = ${input.name}, description = ${input.description ?? null},
          sort_order = ${input.sort_order}, status = ${input.status}, updated_at = ${now}
      where id = ${input.id}
    `;
  } else {
    await sql`
      insert into series (id, code, name, description, sort_order, status, created_at, updated_at)
      values (${id}, ${input.code}, ${input.name}, ${input.description ?? null},
              ${input.sort_order}, ${input.status}, ${now}, ${now})
    `;
  }

  revalidateTag("public-records", "max");
  return id;
}
