import Link from "next/link";
import { getAllTeam } from "@/lib/team";
import { createTeamMember, moveTeamMember, setTeamMemberPublished } from "./actions";
import MemberFields from "./MemberFields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team" };

type Props = { searchParams: Promise<{ error?: string; saved?: string }> };

export default async function TeamPage({ searchParams }: Props) {
  const sp = await searchParams;
  const members = await getAllTeam();

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold text-dp-navy">Team</h1>
        <p className="text-sm text-dp-ink-3">
          Only published members appear on the About page, in the order shown here. Unpublished members are kept.
        </p>
      </div>

      {sp.error ? <p role="alert" className="rounded-lg bg-[#FEF3F2] p-3 text-sm font-semibold text-[#B42318]">{sp.error}</p> : null}
      {sp.saved ? <p role="status" className="rounded-lg bg-[#EEF7EC] p-3 text-sm font-semibold text-[#2F821A]">Saved.</p> : null}

      <div className="overflow-x-auto rounded-xl border border-dp-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-[#F3F3FA] text-dp-navy">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Name and role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-dp-ink-3">No team members yet.</td></tr>
            ) : null}
            {members.map((m, i) => (
              <tr key={m.id} className="border-t border-dp-line align-top">
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <form action={moveTeamMember}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button disabled={i === 0} aria-label={`Move ${m.name} up`} className="rounded border border-dp-line px-2 py-1 disabled:opacity-30">↑</button>
                    </form>
                    <form action={moveTeamMember}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button disabled={i === members.length - 1} aria-label={`Move ${m.name} down`} className="rounded border border-dp-line px-2 py-1 disabled:opacity-30">↓</button>
                    </form>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/team/${m.id}`} className="font-bold text-dp-navy underline">{m.name}</Link>
                  <div className="text-dp-ink-3">{m.role}</div>
                </td>
                <td className="px-4 py-3 font-semibold">{m.published ? "Published" : "Hidden"}</td>
                <td className="px-4 py-3">
                  <form action={setTeamMemberPublished}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="published" value={m.published ? "false" : "true"} />
                    <button className="rounded border border-dp-navy px-3 py-1 text-xs font-bold text-dp-navy">
                      {m.published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-dp-line bg-white p-6">
        <h2 className="mb-4 font-extrabold text-dp-navy">Add a team member</h2>
        <form action={createTeamMember} encType="multipart/form-data" className="space-y-5">
          <MemberFields />
          <button type="submit" className="min-h-11 rounded-lg bg-dp-navy px-6 text-sm font-bold text-white">Add member</button>
        </form>
      </section>
    </div>
  );
}
