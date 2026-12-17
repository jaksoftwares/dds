import Link from "next/link";
import { and, desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatNairobiDate, formatNairobiTime } from "@/lib/booking/time";
import { LEAD_STATUS_LABEL, LEAD_STATUSES, LEAD_TYPE_LABEL, needLabel } from "@/lib/admin-labels";
import { leadFilters } from "./filters";

export const dynamic = "force-dynamic";

export const metadata = { title: "Leads" };

type Props = { searchParams: Promise<{ status?: string; type?: string }> };

export default async function LeadsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const filters = leadFilters(sp);
  const rows = await db
    .select()
    .from(schema.leads)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(schema.leads.createdAt))
    .limit(300);

  const query = new URLSearchParams();
  if (sp.status) query.set("status", sp.status);
  if (sp.type) query.set("type", sp.type);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-dp-navy">Leads</h1>
          <p className="text-sm text-dp-ink-3">{rows.length} shown, newest first (up to 300).</p>
        </div>
        <a
          href={`/admin/leads/export?${query.toString()}`}
          className="rounded-lg border-2 border-dp-navy px-4 py-2 text-sm font-bold text-dp-navy hover:bg-dp-navy hover:text-white"
        >
          Export CSV
        </a>
      </div>

      <form className="flex flex-wrap items-end gap-3" method="get">
        <label className="text-sm font-semibold text-dp-navy">
          Status
          <select name="status" defaultValue={sp.status ?? ""} className="mt-1 block min-h-10 rounded-lg border border-dp-line bg-white px-3">
            <option value="">All</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-dp-navy">
          Type
          <select name="type" defaultValue={sp.type ?? ""} className="mt-1 block min-h-10 rounded-lg border border-dp-line bg-white px-3">
            <option value="">All</option>
            {Object.entries(LEAD_TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-4 text-sm font-bold text-white">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-dp-line bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-[#F3F3FA] text-dp-navy">
            <tr>
              <th className="px-4 py-3">Received (Nairobi)</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Need</th>
              <th className="px-4 py-3">Sector</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-dp-ink-3">No leads match these filters.</td></tr>
            ) : null}
            {rows.map((lead) => (
              <tr key={lead.id} className="border-t border-dp-line align-top">
                <td className="whitespace-nowrap px-4 py-3">
                  {formatNairobiDate(lead.createdAt)}, {formatNairobiTime(lead.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/leads/${lead.id}`} className="font-bold text-dp-navy underline">
                    {lead.name || lead.email}
                  </Link>
                  <div className="text-dp-ink-3">{lead.email}</div>
                </td>
                <td className="px-4 py-3">{LEAD_TYPE_LABEL[lead.type] ?? lead.type}</td>
                <td className="px-4 py-3">{needLabel(lead.need)}</td>
                <td className="px-4 py-3">{lead.sector || "Not given"}</td>
                <td className="px-4 py-3">{lead.sourcePath || "Unknown"}{lead.utmSource ? ` (${lead.utmSource})` : ""}</td>
                <td className="px-4 py-3 font-semibold">{LEAD_STATUS_LABEL[lead.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
