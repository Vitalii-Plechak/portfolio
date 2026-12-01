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
          "transition-[background-color,opacity] duration-700 ease-[ease] motion-reduce:transition-none",
          "in-data-theme-switching:transition-none",
          "in-data-[section=experience]:opacity-0",
        )}
      />
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto flex min-h-19 w-content items-center gap-7.5">
          <Link href="/#hero" aria-label="Vitalii Plechak, home" data-logo-mark>
            <BrandMark className="block h-auto w-11.5" />
          </Link>
          <nav aria-label="Primary" className="flex gap-6.5 text-base leading-none font-semibold max-[900px]:hidden">
            {PRIMARY_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="bg-[linear-gradient(currentColor,currentColor)] bg-size-[0_1.5px] bg-position-[100%_100%]
                  bg-no-repeat py-2 transition-[background-size] duration-300 hover:bg-size-[100%_1.5px]
                  hover:bg-position-[0_100%]"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4.5 max-[900px]:gap-1.5">
            <ThemeToggle />
            <Link
              href="/#contact"
              className={cn(
                buttonVariants(),
                `h-auto min-h-13 gap-3 rounded-none border-0 bg-ink pr-6.5 pl-[calc(26px+var(--slant)/2)] text-[17px]
                leading-none font-bold text-ground duration-180
                [clip-path:polygon(var(--slant)_0,100%_0,100%_100%,0_100%)] hover:-translate-y-0.5 hover:bg-accent
                hover:text-ground focus-visible:ring-0 focus-visible:[clip-path:none]`,
              )}
            >
              Book a call
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
