import Link from "next/link";
import { formatUpdateDate, getAllUpdates, updateTypeLabel } from "@/lib/updates";
import { createUpdate, setUpdatePublished } from "./actions";
import UpdateFields from "./UpdateFields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Updates" };

type Props = { searchParams: Promise<{ error?: string; saved?: string }> };

export default async function UpdatesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const items = await getAllUpdates();

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold text-dp-navy">Updates</h1>
        <p className="text-sm text-dp-ink-3">
          Articles, news and events. Only published items appear on the website, newest first. Drafts are kept here.
        </p>
      </div>

      {sp.error ? <p role="alert" className="rounded-lg bg-[#FEF3F2] p-3 text-sm font-semibold text-[#B42318]">{sp.error}</p> : null}
      {sp.saved ? <p role="status" className="rounded-lg bg-[#EEF7EC] p-3 text-sm font-semibold text-[#2F821A]">Saved.</p> : null}

      <div className="overflow-x-auto rounded-xl border border-dp-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-[#F3F3FA] text-dp-navy">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Type and date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-dp-ink-3">No updates yet.</td></tr>
            ) : null}
            {items.map((u) => (
              <tr key={u.id} className="border-t border-dp-line align-top">
                <td className="px-4 py-3">
                  <Link href={`/admin/updates/${u.id}`} className="font-bold text-dp-navy underline">{u.title}</Link>
                  <div className="text-dp-ink-3">/updates/{u.slug}</div>
                </td>
                <td className="px-4 py-3 text-dp-ink-3">
                  {updateTypeLabel(u.type)}, {formatUpdateDate(u.publishedOn)}
                </td>
                <td className="px-4 py-3 font-semibold">{u.published ? "Published" : "Draft"}</td>
                <td className="px-4 py-3">
                  <form action={setUpdatePublished}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="published" value={u.published ? "false" : "true"} />
                    <button className="rounded border border-dp-navy px-3 py-1 text-xs font-bold text-dp-navy">
                      {u.published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-dp-line bg-white p-6">
        <h2 className="mb-4 font-extrabold text-dp-navy">Add an update</h2>
        <form action={createUpdate} className="space-y-5">
          <UpdateFields />
          <button className="min-h-11 rounded-lg bg-dp-orange px-6 font-bold text-dp-navy">Save update</button>
        </form>
      </section>
    </div>
  );
}
