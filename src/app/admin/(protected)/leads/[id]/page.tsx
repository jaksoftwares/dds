import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatNairobiDate, formatNairobiTime } from "@/lib/booking/time";
import { BOOKING_STATUS_LABEL, LEAD_STATUS_LABEL, LEAD_STATUSES, LEAD_TYPE_LABEL, needLabel } from "@/lib/admin-labels";
import { addLeadNote, updateLeadStatus } from "../actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.id, id)).limit(1);
  if (!lead) notFound();

  const notes = await db
    .select({
      id: schema.leadNotes.id,
      body: schema.leadNotes.body,
      createdAt: schema.leadNotes.createdAt,
      author: schema.staffUsers.name,
    })
    .from(schema.leadNotes)
    .leftJoin(schema.staffUsers, eq(schema.staffUsers.id, schema.leadNotes.authorId))
    .where(eq(schema.leadNotes.leadId, lead.id))
    .orderBy(desc(schema.leadNotes.createdAt));

  const [booking] = lead.bookingId
    ? await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.id, lead.bookingId))
        .limit(1)
    : [];

  const details: [string, string | null | undefined][] = [
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Organization", lead.organization],
    ["Sector", lead.sector],
    ["Need", needLabel(lead.need)],
    ["Budget", lead.budgetBand],
    ["Source page", lead.sourcePath],
    ["UTM source", lead.utmSource],
    ["UTM medium", lead.utmMedium],
    ["UTM campaign", lead.utmCampaign],
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/leads" className="text-sm font-semibold text-dp-navy underline">← All leads</Link>
        <h1 className="mt-2 text-2xl font-extrabold text-dp-navy">{lead.name || lead.email}</h1>
        <p className="text-sm text-dp-ink-3">
          {LEAD_TYPE_LABEL[lead.type]} received {formatNairobiDate(lead.createdAt)}, {formatNairobiTime(lead.createdAt)} (Nairobi)
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-xl border border-dp-line bg-white p-6">
            <h2 className="mb-4 font-extrabold text-dp-navy">Details</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-dp-ink-3">{label}</dt>
                  <dd className="break-words text-dp-navy">{value || "Not given"}</dd>
                </div>
              ))}
            </dl>
            {lead.message ? (
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-dp-ink-3">Message</h3>
                <p className="mt-1 whitespace-pre-wrap text-dp-navy">{lead.message}</p>
              </div>
            ) : null}
          </section>

          {booking ? (
            <section className="rounded-xl border border-dp-line bg-white p-6">
              <h2 className="mb-2 font-extrabold text-dp-navy">Booking</h2>
              <p className="text-dp-navy">
                Reference <strong>{booking.reference}</strong>: {formatNairobiDate(booking.startsAt)}, {formatNairobiTime(booking.startsAt)} (Nairobi).
                Status: {BOOKING_STATUS_LABEL[booking.status]}.
              </p>
              <Link href="/admin/bookings" className="mt-2 inline-block text-sm font-semibold text-dp-navy underline">
                Open in Bookings
              </Link>
            </section>
          ) : null}

          <section className="rounded-xl border border-dp-line bg-white p-6">
            <h2 className="mb-4 font-extrabold text-dp-navy">Notes</h2>
            <form action={addLeadNote} className="space-y-3">
              <input type="hidden" name="id" value={lead.id} />
              <label htmlFor="note" className="sr-only">Add a note</label>
              <textarea id="note" name="body" rows={3} required maxLength={2000} placeholder="What happened on the call, what they asked for, next step" className="w-full rounded-lg border border-dp-line p-3" />
              <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-4 text-sm font-bold text-white">Add note</button>
            </form>
            <ul className="mt-6 space-y-4">
              {notes.length === 0 ? <li className="text-dp-ink-3">No notes yet.</li> : null}
              {notes.map((n) => (
                <li key={n.id} className="border-l-4 border-dp-orange pl-4">
                  <p className="whitespace-pre-wrap text-dp-navy">{n.body}</p>
                  <p className="mt-1 text-xs text-dp-ink-3">
                    {n.author ?? "Staff"}, {formatNairobiDate(n.createdAt)} {formatNairobiTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-dp-line bg-white p-6">
            <h2 className="mb-4 font-extrabold text-dp-navy">Status</h2>
            <form action={updateLeadStatus} className="space-y-3">
              <input type="hidden" name="id" value={lead.id} />
              <label htmlFor="status" className="sr-only">Status</label>
              <select id="status" name="status" defaultValue={lead.status} className="min-h-11 w-full rounded-lg border border-dp-line bg-white px-3">
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>
                ))}
              </select>
              <button type="submit" className="min-h-10 w-full rounded-lg bg-dp-orange px-4 text-sm font-bold text-dp-navy hover:bg-[#e65700]">
                Save status
              </button>
            </form>
          </section>
          <section className="rounded-xl border border-dp-line bg-white p-6 text-sm">
            <h2 className="mb-2 font-extrabold text-dp-navy">Reply</h2>
            <p className="text-dp-ink-2">
              Email: <a className="font-semibold underline" href={`mailto:${lead.email}`}>{lead.email}</a>
            </p>
            {lead.phone ? (
              <p className="mt-1 text-dp-ink-2">
                Phone: <a className="font-semibold underline" href={`tel:${lead.phone.replace(/\s/g, "")}`}>{lead.phone}</a>
              </p>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
