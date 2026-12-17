import SignInForm from "./SignInForm";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm rounded-xl border border-[#DCDCEA] bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#C24B00]">
          Dovepeak Technologies
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#000027]">Staff sign-in</h1>
        <p className="mt-1 text-sm text-[#4A4A68]">Accounts are created by an administrator.</p>
        <div className="mt-6">
          <SignInForm />
        </div>
      </div>
    </main>
  );
}
