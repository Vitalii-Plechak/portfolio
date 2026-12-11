import Link from "next/link";

import { BrandMark } from "@/components/ui/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ThemeToggle } from "./theme-toggle";

const PRIMARY_LINKS = [
  { href: "/#experience", label: "Experience" },
  { href: "/#case-studies", label: "Case studies" },
];

export function SiteHeader() {
  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-39 h-24 glass-band mask-[linear-gradient(black_65%,transparent)]",
          "transition-[background-color,opacity] duration-700 motion-reduce:transition-none",
          "in-data-theme-switching:transition-none",
          "in-data-[section=experience]:opacity-0",
        )}
      />
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto flex min-h-header-offset w-content items-center gap-7.5">
          <Link href="/#hero" aria-label="Vitalii Plechak, home" data-logo-mark>
            <BrandMark className="block h-auto w-11.5" />
          </Link>
          <nav aria-label="Primary" className="flex gap-6.5 text-base leading-none font-semibold max-md:hidden">
            {PRIMARY_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className={buttonVariants({ variant: "link", className: "py-2" })}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4.5 max-md:gap-1.5">
            <ThemeToggle />
            <Link href="/#contact" className={buttonVariants()} data-focus-target>
              Book a call
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
