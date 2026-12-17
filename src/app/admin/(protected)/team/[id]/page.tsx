import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import MemberFields from "../MemberFields";
import { updateTeamMember } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit team member" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditTeamMemberPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID.test(id)) notFound();
  const [member] = await db.select().from(schema.teamMembers).where(eq(schema.teamMembers.id, id)).limit(1);
  if (!member) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/team" className="text-sm font-semibold text-dp-navy underline">← Team</Link>
      <h1 className="text-2xl font-extrabold text-dp-navy">{member.name}</h1>
      {sp.error ? <p role="alert" className="rounded-lg bg-[#FEF3F2] p-3 text-sm font-semibold text-[#B42318]">{sp.error}</p> : null}
      {sp.saved ? <p role="status" className="rounded-lg bg-[#EEF7EC] p-3 text-sm font-semibold text-[#2F821A]">Saved.</p> : null}
      <form action={updateTeamMember} encType="multipart/form-data" className="space-y-5 rounded-xl border border-dp-line bg-white p-6">
        <input type="hidden" name="id" value={member.id} />
        <MemberFields member={member} />
        <button type="submit" className="min-h-11 rounded-lg bg-dp-navy px-6 text-sm font-bold text-white">Save changes</button>
      </form>
    </div>
  );
}
