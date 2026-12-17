import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { signOut } from "../sign-in/actions";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Real authorization check: the session is verified against the database.
  const session = await requireStaff();

  return (
    <>
      <header className="flex items-center justify-between border-b border-[#DCDCEA] bg-white px-6 py-4">
        <nav aria-label="Staff" className="flex items-center gap-5 text-sm font-semibold text-[#000027]">
          <Link href="/admin" className="font-bold">Dovepeak staff</Link>
          <Link href="/admin/leads">Leads</Link>
          <Link href="/admin/bookings">Bookings</Link>
          <Link href="/admin/availability">Availability</Link>
          <Link href="/admin/team">Team</Link>
        </nav>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-[#4A4A68]">{session.user.name}</span>
          <form action={signOut}>
            <button type="submit" className="font-semibold text-[#000027] underline">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </>
  );
}
