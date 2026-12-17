import type { Metadata } from "next";
import Link from "next/link";
import Section from "@/components/site/Section";
import ButtonLink from "@/components/site/ButtonLink";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <Section tone="navy">
          <p className="text-[13px] font-bold tracking-[3px] text-dp-orange uppercase">Error 404</p>
          <h1 className="mt-3 text-[40px] font-extrabold tracking-tight sm:text-[56px]">This page does not exist.</h1>
          <p className="mt-4 max-w-xl text-lg text-dp-on-navy-2">
            It may have moved. Try one of these instead.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/">Go to the home page</ButtonLink>
            <ButtonLink href="/work" variant="outlineOnNavy">See our work</ButtonLink>
            <Link href="/contact" className="inline-flex min-h-11 items-center px-2 font-bold text-dp-offwhite underline">Contact us</Link>
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}
