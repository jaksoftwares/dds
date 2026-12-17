import type { Metadata } from "next";
import Section from "@/components/site/Section";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Dovepeak Technologies collects, uses and protects personal data, in line with the Kenya Data Protection Act, 2019.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <Section tone="light">
      <article className="prose-dp mx-auto max-w-3xl space-y-6 text-[16px] leading-relaxed text-dp-ink-2">
        <h1 className="text-[36px] font-extrabold tracking-tight text-dp-navy">Privacy Policy</h1>
        <p>
          {SITE.name} (&ldquo;we&rdquo;) respects your privacy. This policy explains what personal data we collect when
          you use this website, why we collect it, how long we keep it, and your rights under the Kenya Data Protection
          Act, 2019.
        </p>

        <h2 className="pt-4 text-2xl font-bold text-dp-navy">What we collect</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Enquiries and consultation requests:</strong> name, email, phone or WhatsApp number, organization, sector, what you need, budget range (optional), and your message.</li>
          <li><strong>Sign-ups:</strong> your email address, for the newsletter or product launch notifications.</li>
          <li><strong>Website analytics:</strong> how visitors use the site. Only collected after you accept cookies.</li>
        </ul>

        <h2 className="pt-4 text-2xl font-bold text-dp-navy">Why we collect it</h2>
        <p>
          To reply to your enquiry, arrange a consultation, send the newsletter or product notifications you asked for,
          and understand how the site is used. We do not sell personal data.
        </p>

        <h2 className="pt-4 text-2xl font-bold text-dp-navy">How long we keep it</h2>
        <p>
          Enquiry, sign-up and booking records are kept for 24 months after the last contact, then deleted. Booking reminders are sent from the booking record and are not kept separately.
        </p>

        <h2 className="pt-4 text-2xl font-bold text-dp-navy">Your rights</h2>
        <p>
          You can ask us to see, correct or delete the personal data we hold about you, or to stop receiving messages.
          Write to <a href={`mailto:${SITE.email}`} className="font-semibold underline">{SITE.email}</a>. We will reply
          within the time set by the Act.
        </p>

        <h2 className="pt-4 text-2xl font-bold text-dp-navy">Cookies</h2>
        <p>
          We use only the cookies needed to run the site. Analytics and advertising tools load only after you accept
          them in the cookie notice.
        </p>

        <h2 className="pt-4 text-2xl font-bold text-dp-navy">Contact</h2>
        <p>
          {SITE.name}, {SITE.addressLine}. Email <a href={`mailto:${SITE.email}`} className="font-semibold underline">{SITE.email}</a>,
          or call {SITE.phoneDisplay}.
        </p>
        {/* DRAFT: counsel must review before publishing. Confirm the retention period and any ODPC registration requirement. */}
      </article>
    </Section>
  );
}
