import Link from "next/link";

// A slow, endless row of links. The list is repeated so the loop is seamless;
// the repeat is hidden from assistive technology and removed for reduced motion.
export default function Marquee({ items }: { items: { label: string; href: string }[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={`${hidden ? "b" : "a"}-${item.label}`} className="flex items-center">
          <Link
            href={item.href}
            tabIndex={hidden ? -1 : undefined}
            className="whitespace-nowrap px-7 py-4 text-[17px] font-semibold text-dp-offwhite transition-colors hover:text-dp-orange"
          >
            {item.label}
          </Link>
          <span className="text-dp-orange" aria-hidden="true">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee overflow-hidden border-y border-dp-line-on-navy bg-dp-navy">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
