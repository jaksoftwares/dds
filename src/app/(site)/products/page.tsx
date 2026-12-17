import type { Metadata } from "next";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import SignupForm from "@/components/site/SignupForm";

export const metadata: Metadata = {
  title: "Digital Products",
  description: "Digital products for sustainability and efficiency. Launching over time. Get notified when they are ready.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1"
          tone="navy"
          eyebrow="Pillar 04"
          title="Digital products for sustainability and efficiency."
          intro="Digital products that drive sustainability and efficiency for organizations across sectors. They launch over time."
        />
      </Section>
      <Section tone="light">
        <div className="max-w-xl rounded-xl border border-dp-line bg-dp-white p-8">
          <SignupForm
            type="product_notify"
            heading="Get notified at launch"
            body="Leave your email and we will tell you when our products are available."
            buttonLabel="Notify me"
            tone="light"
          />
        </div>
      </Section>
    </>
  );
}
