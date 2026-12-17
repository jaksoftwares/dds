import { and, desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth/session";
import { formatNairobiDate, formatNairobiTime } from "@/lib/booking/time";
import { LEAD_STATUS_LABEL, LEAD_TYPE_LABEL, needLabel } from "@/lib/admin-labels";
import { leadFilters } from "../filters";

export const dynamic = "force-dynamic";

/**
 * CSV cells that start with a formula character are prefixed with an
 * apostrophe, so a spreadsheet does not run them as formulas.
 */
function csvCell(value: string | null | undefined): string {
  let text = value ?? "";
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  await requireStaff();

  const url = new URL(request.url);
  const filters = leadFilters({
    status: url.searchParams.get("status") ?? undefined,
    type: url.searchParams.get("type") ?? undefined,
  });
  const rows = await db
    .select()
    .from(schema.leads)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(schema.leads.createdAt));

  const header = [
    "Received (Nairobi date)",
    "Received (Nairobi time)",
    "Type",
    "Status",
    "Name",
    "Email",
    "Phone",
    "Organization",
    "Sector",
    "Need",
    "Source page",
    "UTM source",
    "UTM medium",
    "UTM campaign",
    "Message",
  ];

  const lines = [header.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push(
      [
        formatNairobiDate(r.createdAt),
        formatNairobiTime(r.createdAt),
        LEAD_TYPE_LABEL[r.type] ?? r.type,
        LEAD_STATUS_LABEL[r.status],
        r.name,
        r.email,
        r.phone,
        r.organization,
        r.sector,
        needLabel(r.need),
        r.sourcePath,
        r.utmSource,
        r.utmMedium,
        r.utmCampaign,
        r.message,
      ]
        .map((v) => csvCell(v))
        .join(",")
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dovepeak-leads-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
