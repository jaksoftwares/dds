import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUpdateById } from "@/lib/updates";
import { setUpdatePublished, updateUpdate } from "../actions";
import UpdateFields from "../UpdateFields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit update" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
};

export default async function EditUpdatePage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/updates");
  const item = await getUpdateById(id);
  if (!item) notFound();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/updates" className="text-sm font-bold text-dp-navy underline">Back to updates</Link>
          <h1 className="mt-2 text-2xl font-extrabold text-dp-navy">{item.title}</h1>
          <p className="text-sm font-semibold">
            {item.published ? (
              <>
                Published.{" "}
                <Link href={`/updates/${item.slug}`} className="underline" target="_blank" rel="noopener noreferrer">
                  View on the website
                </Link>
              </>
            ) : (
              "Draft: not visible on the website."
            )}
          </p>
        </div>
        <form action={setUpdatePublished}>
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="published" value={item.published ? "false" : "true"} />
          <button className="rounded border border-dp-navy px-4 py-2 text-sm font-bold text-dp-navy">
            {item.published ? "Unpublish" : "Publish"}
          </button>
        </form>
      </div>

      {sp.error ? <p role="alert" className="rounded-lg bg-[#FEF3F2] p-3 text-sm font-semibold text-[#B42318]">{sp.error}</p> : null}
      {sp.saved ? <p role="status" className="rounded-lg bg-[#EEF7EC] p-3 text-sm font-semibold text-[#2F821A]">Saved.</p> : null}

      <form action={updateUpdate} className="space-y-5 rounded-xl border border-dp-line bg-white p-6">
        <input type="hidden" name="id" value={item.id} />
        <UpdateFields item={item} />
        <button className="min-h-11 rounded-lg bg-dp-orange px-6 font-bold text-dp-navy">Save changes</button>
      </form>
    </div>
  );
}
