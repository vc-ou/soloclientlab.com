import { notFound } from "next/navigation";
import { AdminShell, FormActions } from "@/components/admin";
import { AdminDemandFields } from "@/components/admin-demand-fields";
import { PostEditorFields } from "@/components/post-editor-fields";
import { upsertDemand, upsertPost, upsertRecord, upsertSeries } from "@/lib/actions";
import { getAdminPosts, getAnyPostById } from "@/lib/domains/content";
import { getAdminRecordById, getAdminSeries } from "@/lib/domains/records";
import { getDemandById } from "@/lib/domains/leads";
import { AdminRecordFields } from "@/components/admin-record-fields";
import { AdminSeriesFields } from "@/components/admin-series-fields";

type ContentEditorProps = {
  params: Promise<{ kind: string; id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function ContentEditorPage({ params, searchParams }: ContentEditorProps) {
  const { kind, id } = await params;
  const { error } = await searchParams;

  if (kind === "record") {
    const [record, series] = await Promise.all([
      id === "new" ? Promise.resolve(null) : getAdminRecordById(id),
      getAdminSeries()
    ]);
    if (id !== "new" && !record) notFound();

    return (
      <AdminShell title={record ? "编辑记录" : "新建记录"}>
        <form action={upsertRecord} className="admin-form">
          {error ? <p className="admin-action-feedback">{decodeURIComponent(error)}</p> : null}
          <AdminRecordFields record={record} series={series} />
        </form>
      </AdminShell>
    );
  }

  if (kind === "series") {
    const allSeries = await getAdminSeries();
    const item = id === "new" ? null : allSeries.find((entry) => entry.id === id) ?? null;
    if (id !== "new" && !item) notFound();

    return (
      <AdminShell title={item ? "编辑 Series" : "新建 Series"}>
        <form action={upsertSeries} className="admin-form">
          {error ? <p className="admin-action-feedback">{decodeURIComponent(error)}</p> : null}
          <AdminSeriesFields series={item} />
        </form>
      </AdminShell>
    );
  }

  if (kind === "post") {
    const [post, posts] = await Promise.all([
      id === "new" ? Promise.resolve(null) : getAnyPostById(id).then((item) => item ?? null),
      getAdminPosts()
    ]);
    if (id !== "new" && !post) notFound();

    return (
      <AdminShell title={post ? "编辑文章" : "新建文章"}>
        <form action={upsertPost} className="admin-form">
          {error ? <p className="admin-action-feedback">{decodeURIComponent(error)}</p> : null}
          <input type="hidden" name="id" value={post?.id ?? ""} />
          <PostEditorFields post={post} posts={posts} />
          <FormActions />
        </form>
      </AdminShell>
    );
  }

  if (kind === "demand") {
    const demand = id === "new" ? null : (await getDemandById(id)) ?? null;
    if (id !== "new" && !demand) notFound();

    return (
      <AdminShell title={demand ? "编辑需求" : "新建需求"}>
        <form action={upsertDemand} className="admin-form">
          {error ? <p className="admin-action-feedback">{decodeURIComponent(error)}</p> : null}
          <input type="hidden" name="id" value={demand?.id ?? ""} />
          <AdminDemandFields demand={demand} />
          <FormActions />
        </form>
      </AdminShell>
    );
  }

  notFound();
}
