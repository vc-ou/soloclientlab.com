import Link from "next/link";
import { getPublicRecordBySlug } from "@/lib/domains/records";

/** origin_record 存来源记录 slug；查不到已发布记录时不编造来源。 */
export async function ToolOrigin({ originRecord }: { originRecord?: string }) {
  if (!originRecord) return null;
  const record = await getPublicRecordBySlug(originRecord);
  if (!record) return null;

  return (
    <p className="scl-tool-origin">
      Built after{" "}
      <Link href={`/records/${record.slug}`} prefetch={false}>
        [{record.date} · {record.title || record.scene}]
      </Link>
      . Not before.
    </p>
  );
}
