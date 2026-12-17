import { asc, gt } from "drizzle-orm";
import { db, schema } from "@/db";
import { getSettings } from "@/lib/booking/service";
import { formatNairobiDate, formatNairobiTime } from "@/lib/booking/time";
import {
  addAvailabilityBlock,
  addAvailabilityRule,
  deleteAvailabilityBlock,
  deleteAvailabilityRule,
  saveBookingSettings,
  saveBookingType,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Availability" };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function hm(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

const field = "min-h-10 rounded-lg border border-dp-line bg-white px-3 text-base";

export default async function AvailabilityPage() {
  const [settings, types, rules, blocks] = await Promise.all([
    getSettings(),
    db.select().from(schema.bookingTypes).orderBy(asc(schema.bookingTypes.sortOrder)),
    db.select().from(schema.availabilityRules).orderBy(asc(schema.availabilityRules.weekday), asc(schema.availabilityRules.startMinute)),
    db
      .select()
      .from(schema.availabilityBlocks)
      .where(gt(schema.availabilityBlocks.endsAt, new Date()))
      .orderBy(asc(schema.availabilityBlocks.startsAt)),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold text-dp-navy">Availability</h1>
        <p className="text-sm text-dp-ink-3">
          All times are Nairobi time. Changes apply to new bookings straight away. Existing bookings are not moved.
        </p>
      </div>

      <section className="rounded-xl border border-dp-line bg-white p-6">
        <h2 className="mb-1 font-extrabold text-dp-navy">Session types</h2>
        <p className="mb-4 text-sm text-dp-ink-3">
          Visitors choose a type when booking. Inactive types are hidden from the public picker. Existing bookings are not changed.
        </p>
        <ul className="divide-y divide-dp-line">
          {types.map((t) => (
            <li key={t.slug} className="py-4">
              <form action={saveBookingType} className="grid gap-3 sm:grid-cols-[1.4fr_0.8fr_auto_auto] sm:items-end">
                <input type="hidden" name="slug" value={t.slug} />
                <label className="text-sm font-semibold text-dp-navy">
                  Name
                  <input name="name" required maxLength={80} defaultValue={t.name} className={`${field} mt-1 block w-full`} />
                </label>
                <label className="text-sm font-semibold text-dp-navy">
                  Minutes
                  <input name="minutes" type="number" min={15} max={240} required defaultValue={t.minutes} className={`${field} mt-1 block w-full`} />
                </label>
                <label className="flex items-center gap-2 pb-2 text-sm font-semibold text-dp-navy">
                  <input name="active" type="checkbox" defaultChecked={t.active} className="h-5 w-5" />
                  Bookable
                </label>
                <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-4 text-sm font-bold text-white">Save</button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-dp-line bg-white p-6">
        <h2 className="mb-4 font-extrabold text-dp-navy">Booking settings</h2>
        <form action={saveBookingSettings} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-dp-navy">
            Buffer between sessions (minutes)
            <input name="bufferMinutes" type="number" min={0} max={60} defaultValue={settings.bufferMinutes} className={`${field} mt-1 block w-full`} />
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Minimum notice (hours)
            <input name="minNoticeHours" type="number" min={0} max={168} defaultValue={settings.minNoticeHours} className={`${field} mt-1 block w-full`} />
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Booking horizon (days ahead)
            <input name="maxDaysAhead" type="number" min={1} max={365} defaultValue={settings.maxDaysAhead} className={`${field} mt-1 block w-full`} />
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Changes close (hours before)
            <input name="cancelCutoffHours" type="number" min={0} max={168} defaultValue={settings.cancelCutoffHours} className={`${field} mt-1 block w-full`} />
          </label>
          <div className="flex items-end">
            <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-5 text-sm font-bold text-white">Save settings</button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-dp-line bg-white p-6">
        <h2 className="mb-1 font-extrabold text-dp-navy">Weekly hours</h2>
        <p className="mb-4 text-sm text-dp-ink-3">Each row is an open window. Add two rows for a split day, such as a lunch break.</p>
        <ul className="mb-6 divide-y divide-dp-line">
          {rules.length === 0 ? <li className="py-3 text-dp-ink-3">No hours set. Nothing can be booked.</li> : null}
          {rules.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="font-semibold text-dp-navy">
                {DAYS[r.weekday]}: {hm(r.startMinute)} to {hm(r.endMinute)}
              </span>
              <form action={deleteAvailabilityRule}>
                <input type="hidden" name="id" value={r.id} />
                <button className="text-sm font-semibold text-[#B42318] underline">Remove</button>
              </form>
            </li>
          ))}
        </ul>
        <form action={addAvailabilityRule} className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold text-dp-navy">
            Day
            <select name="weekday" defaultValue="1" className={`${field} mt-1 block`}>
              {DAYS.map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Opens
            <input name="start" type="time" step={900} required defaultValue="08:00" className={`${field} mt-1 block`} />
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Closes
            <input name="end" type="time" step={900} required defaultValue="17:00" className={`${field} mt-1 block`} />
          </label>
          <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-4 text-sm font-bold text-white">Add hours</button>
        </form>
      </section>

      <section className="rounded-xl border border-dp-line bg-white p-6">
        <h2 className="mb-1 font-extrabold text-dp-navy">Blocked times</h2>
        <p className="mb-4 text-sm text-dp-ink-3">Holidays, travel, or internal work. Nothing is offered during a block.</p>
        <ul className="mb-6 divide-y divide-dp-line">
          {blocks.length === 0 ? <li className="py-3 text-dp-ink-3">No upcoming blocks.</li> : null}
          {blocks.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="text-dp-navy">
                <strong>{formatNairobiDate(b.startsAt)}</strong>, {formatNairobiTime(b.startsAt)} to{" "}
                {formatNairobiDate(b.endsAt) === formatNairobiDate(b.startsAt) ? formatNairobiTime(b.endsAt) : `${formatNairobiDate(b.endsAt)}, ${formatNairobiTime(b.endsAt)}`}
                {b.reason ? <span className="text-dp-ink-3"> · {b.reason}</span> : null}
              </span>
              <form action={deleteAvailabilityBlock}>
                <input type="hidden" name="id" value={b.id} />
                <button className="text-sm font-semibold text-[#B42318] underline">Remove</button>
              </form>
            </li>
          ))}
        </ul>
        <form action={addAvailabilityBlock} className="grid gap-3 sm:grid-cols-[1fr_1fr_1.2fr_auto] sm:items-end">
          <label className="text-sm font-semibold text-dp-navy">
            From (Nairobi)
            <input name="startsAt" type="datetime-local" required className={`${field} mt-1 block w-full`} />
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Until (Nairobi)
            <input name="endsAt" type="datetime-local" required className={`${field} mt-1 block w-full`} />
          </label>
          <label className="text-sm font-semibold text-dp-navy">
            Reason
            <input name="reason" maxLength={160} placeholder="Public holiday" className={`${field} mt-1 block w-full`} />
          </label>
          <button type="submit" className="min-h-10 rounded-lg bg-dp-navy px-4 text-sm font-bold text-white">Add block</button>
        </form>
      </section>
    </div>
  );
}
