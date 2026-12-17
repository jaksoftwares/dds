import { findValidInvite } from "@/lib/auth/invite";
import SetPasswordForm from "./SetPasswordForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Set your password", robots: { index: false, follow: false } };

type Props = { params: Promise<{ token: string }> };

export default async function SetPasswordPage({ params }: Props) {
  const { token } = await params;
  const invite = await findValidInvite(token);

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm rounded-xl border border-[#DCDCEA] bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#C24B00]">Dovepeak Technologies</p>
        {invite ? (
          <>
            <h1 className="mt-2 text-2xl font-extrabold text-[#000027]">Welcome, {invite.name}</h1>
            <p className="mt-1 mb-6 text-sm text-[#4A4A68]">Choose a password for {invite.email}.</p>
            <SetPasswordForm token={token} />
          </>
        ) : (
          <>
            <h1 className="mt-2 text-2xl font-extrabold text-[#000027]">This link is not valid</h1>
            <p className="mt-2 text-sm text-[#4A4A68]">
              It may have expired (links last 24 hours) or been used already. Ask an administrator for a new invitation.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
