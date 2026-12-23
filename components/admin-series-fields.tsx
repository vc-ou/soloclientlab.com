import { FormActions } from "@/components/admin";
import type { Series } from "@/lib/types";

export function AdminSeriesFields({ series }: { series: Series | null }) {
  return (
    <div className="admin-form">
      <input type="hidden" name="id" value={series?.id ?? ""} />
      <div className="scl-record-form-grid">
        <label className="scl-record-field">
          <span>code <b aria-hidden="true">*</b></span>
          <input name="code" type="text" defaultValue={series?.code ?? ""} placeholder="S01" required />
        </label>
        <label className="scl-record-field">
          <span>name <b aria-hidden="true">*</b></span>
          <input name="name" type="text" defaultValue={series?.name ?? ""} placeholder="Listing Autopsy" required />
        </label>
        <label className="scl-record-field">
          <span>sort_order</span>
          <input name="sort_order" type="number" defaultValue={series?.sort_order ?? 0} />
        </label>
        <label className="scl-record-field">
          <span>status</span>
          <select name="status" defaultValue={series?.status ?? "active"}>
            <option value="active">active</option>
            <option value="archived">archived</option>
          </select>
        </label>
        <label className="scl-record-field full">
          <span>description</span>
          <textarea name="description" rows={3} defaultValue={series?.description ?? ""} />
        </label>
      </div>
      <FormActions />
    </div>
  );
}
