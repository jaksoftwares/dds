import type { TeamMember } from "@/lib/team";

const field = "min-h-11 w-full rounded-lg border border-dp-line bg-white px-3 text-base";

/** Shared fields for creating and editing a team member. Server component. */
export default function MemberFields({ member }: { member?: TeamMember }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-dp-navy">
          Name <span className="text-[#B42318]">*</span>
          <input name="name" required maxLength={120} defaultValue={member?.name ?? ""} className={`${field} mt-1.5 block`} />
        </label>
        <label className="text-sm font-semibold text-dp-navy">
          Role <span className="text-[#B42318]">*</span>
          <input name="role" required maxLength={120} defaultValue={member?.role ?? ""} placeholder="Founder &amp; CEO" className={`${field} mt-1.5 block`} />
        </label>
      </div>
      <label className="block text-sm font-semibold text-dp-navy">
        Bio <span className="font-normal text-dp-ink-3">(shown on the About page, up to 600 characters)</span>
        <textarea name="bio" rows={4} maxLength={600} defaultValue={member?.bio ?? ""} className="mt-1.5 w-full rounded-lg border border-dp-line bg-white p-3 text-base" />
      </label>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="text-sm font-semibold text-dp-navy">
          Photo <span className="font-normal text-dp-ink-3">(JPG, PNG or WebP, up to 2 MB{member?.photoPath ? "; choose a file only to replace it" : ""})</span>
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1.5 block w-full text-sm" />
        </label>
        {member?.photoPath ? (
          // eslint-disable-next-line @next/next/no-img-element -- a plain preview of an admin upload
          <img src={member.photoPath} alt="" className="h-20 w-20 rounded-full object-cover" />
        ) : null}
      </div>
      <label className="flex items-center gap-3 text-sm font-semibold text-dp-navy">
        <input type="checkbox" name="published" defaultChecked={member?.published ?? false} className="h-5 w-5" />
        Published (visible on the About page)
      </label>
    </>
  );
}
