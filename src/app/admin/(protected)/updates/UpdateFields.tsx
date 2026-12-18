import { updateTypes, type Update } from "@/lib/updates";

const field = "min-h-11 w-full rounded-lg border border-dp-line bg-white px-3 text-base";

/** Shared fields for creating and editing an update. Server component. */
export default function UpdateFields({ item }: { item?: Update }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <label className="text-sm font-semibold text-dp-navy">
          Title <span className="text-[#B42318]">*</span>
          <input name="title" required maxLength={160} defaultValue={item?.title ?? ""} className={`${field} mt-1.5 block`} />
        </label>
        <label className="text-sm font-semibold text-dp-navy">
          Type <span className="text-[#B42318]">*</span>
          <select name="type" required defaultValue={item?.type ?? "news"} className={`${field} mt-1.5 block`}>
            {updateTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label.replace(/s$/, "")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold text-dp-navy">
        Summary <span className="font-normal text-dp-ink-3">(one or two sentences, shown in listings, up to 400 characters)</span>
        <textarea name="summary" required rows={2} maxLength={400} defaultValue={item?.summary ?? ""} className="mt-1.5 w-full rounded-lg border border-dp-line bg-white p-3 text-base" />
      </label>
      <label className="block text-sm font-semibold text-dp-navy">
        Text <span className="font-normal text-dp-ink-3">(separate paragraphs with a blank line)</span>
        <textarea name="body" rows={12} maxLength={20000} defaultValue={item?.body ?? ""} className="mt-1.5 w-full rounded-lg border border-dp-line bg-white p-3 text-base" />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold text-dp-navy">
          Date <span className="text-[#B42318]">*</span>
          <input name="publishedOn" type="date" required defaultValue={item?.publishedOn ?? ""} className={`${field} mt-1.5 block`} />
        </label>
        <label className="text-sm font-semibold text-dp-navy">
          Web address <span className="font-normal text-dp-ink-3">(leave blank to create one automatically)</span>
          <input name="slug" maxLength={120} defaultValue={item?.slug ?? ""} placeholder="my-update" className={`${field} mt-1.5 block`} />
        </label>
        <label className="flex min-h-11 items-center gap-3 self-end text-sm font-semibold text-dp-navy">
          <input name="published" type="checkbox" defaultChecked={item?.published ?? false} className="h-5 w-5" />
          Published on the website
        </label>
      </div>
    </>
  );
}
