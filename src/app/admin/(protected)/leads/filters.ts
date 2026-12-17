import { eq, type SQL } from "drizzle-orm";
import { schema } from "@/db";
import { LEAD_STATUSES, LEAD_TYPE_LABEL } from "@/lib/admin-labels";

type LeadQuery = { status?: string; type?: string };

/** Filters from the URL. Unknown values are ignored, never passed to the database. */
export function leadFilters(sp: LeadQuery): SQL[] {
  const conditions: SQL[] = [];
  if (sp.status && (LEAD_STATUSES as readonly string[]).includes(sp.status)) {
    conditions.push(eq(schema.leads.status, sp.status as (typeof LEAD_STATUSES)[number]));
  }
  if (sp.type && Object.keys(LEAD_TYPE_LABEL).includes(sp.type)) {
    conditions.push(eq(schema.leads.type, sp.type as "enquiry"));
  }
  return conditions;
}
