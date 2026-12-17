import Link from "next/link";
import { and, asc, desc, eq, gte, lt, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatNairobiDate, formatNairobiTime } from "@/lib/booking/time";
import { BOOKING_STATUS_LABEL, needLabel } from "@/lib/admin-labels";
import { setBookingStatus } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bookings" };

type Props = { searchParams: Promise<{ view?: string; status?: string }> };

const VIEWS = ["upcoming", "past", "all"] as const;
const STATUSES = ["confirmed", "cancelled", "completed", "no_show"] as const;

export default async function BookingsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const view = (VIEWS as readonly string[]).includes(sp.view ?? "") ? (sp.view as (typeof VIEWS)[number]) : "upcoming";
  const status = (STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as (typeof STATUSES)[number]) : "";

  const now = new Date();
  const conditions: SQL[] = [];
  if (view === "upcoming") conditions.push(gte(schema.bookings.startsAt, now));
  if (view === "past") conditions.push(lt(schema.bookings.startsAt, now));
  if (status) conditions.push(eq(schema.bookings.status, status));

  const rows = await db
    .select({
      booking: schema.bookings,
      leadId: schema.leads.id,
      need: schema.leads.need,
    })
    .from(schema.bookings)
    .leftJoin(schema.leads, eq(schema.leads.bookingId, schema.bookings.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(view === "past" ? desc(schema.bookings.startsAt) : asc(schema.bookings.startsAt))
    .limit(300);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-dp-navy">Bookings</h1>
        <p className="text-sm text-dp-ink-3">Times are Nairobi time. Changes made here email the visitor when cancelled.</p>
      </div>

      <form className="flex flex-wrap items-end gap-3" method="get">
        <label className="text-sm font-semibold text-dp-navy">
          Show
          <select name="view" defaultValue={view} className="mt-1 block min-h-10 rounded-lg border border-dp-line bg-white px-3">
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="all">All</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-dp-navy">
          Status
          <select name="status" defaultValue={status} className="mt-1 block min-h-10 rounded-lg border border-dp-line bg-white px-3">
            <option value="">Any</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{BOOKING_STATUS_LABEL[s]}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-4 text-sm font-bold text-white">Apply</button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-dp-line bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-[#F3F3FA] text-dp-navy">
            <tr>
              <th className="px-4 py-3">When (Nairobi)</th>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Need</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-dp-ink-3">No bookings match these filters.</td></tr>
            ) : null}
            {rows.map(({ booking: b, leadId, need }) => (
              <tr key={b.id} className="border-t border-dp-line align-top">
                <td className="whitespace-nowrap px-4 py-3">
                  {formatNairobiDate(b.startsAt)}
                  <br />
                  {formatNairobiTime(b.startsAt)} to {formatNairobiTime(b.endsAt)}
                </td>
                <td className="px-4 py-3 font-mono">{b.reference}</td>
                <td className="px-4 py-3">
                  {leadId ? (
                    <Link href={`/admin/leads/${leadId}`} className="font-bold text-dp-navy underline">{b.name}</Link>
                  ) : (
                    <span className="font-bold text-dp-navy">{b.name}</span>
                  )}
                  {b.organization ? <div className="text-dp-ink-3">{b.organization}</div> : null}
                </td>
                <td className="px-4 py-3">
                  <a className="underline" href={`mailto:${b.email}`}>{b.email}</a>
                  {b.phone ? <div className="text-dp-ink-3">{b.phone}</div> : null}
                </td>
                <td className="px-4 py-3">{needLabel(need ?? b.need)}</td>
                <td className="px-4 py-3 font-semibold">
                  {BOOKING_STATUS_LABEL[b.status]}
                  {b.rescheduledFromId ? <div className="text-xs font-normal text-dp-ink-3">Moved from an earlier time</div> : null}
                </td>
                <td className="px-4 py-3">
                  {b.status === "confirmed" ? (
                    <div className="flex flex-wrap gap-2">
                      <form action={setBookingStatus}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="status" value="completed" />
                        <button className="rounded border border-dp-navy px-2 py-1 text-xs font-bold text-dp-navy">Completed</button>
                      </form>
                      <form action={setBookingStatus}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="status" value="no_show" />
                        <button className="rounded border border-dp-navy px-2 py-1 text-xs font-bold text-dp-navy">No show</button>
                      </form>
                      <form action={setBookingStatus}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="status" value="cancelled" />
                        <button className="rounded border border-[#B42318] px-2 py-1 text-xs font-bold text-[#B42318]">Cancel</button>
                      </form>
                    </div>
                  ) : (
                    <span className="text-dp-ink-3">None</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
