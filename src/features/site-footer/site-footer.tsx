import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { BASE_LOCATION } from "@/lib/base-location";
import { getSiteSettings } from "@/lib/get-site-settings";

import { FooterState } from "./footer-state";
import { FooterWordmark } from "./footer-wordmark";
import { getCopyrightYear } from "./get-copyright-year";

import "./site-footer.css";

const LINK_CLASS_NAME = buttonVariants({ variant: "link" });

const SITE_LINKS = [
  { href: "/#experience", label: "Experience" },
  { href: "/#case-studies", label: "Case studies" },
  { href: "/#skills", label: "Skills" },
];

export async function SiteFooter() {
  const [{ bookingUrl, resume, footer }, copyrightYear] = await Promise.all([getSiteSettings(), getCopyrightYear()]);
  const { fullName, pitch, githubUrl, linkedinUrl, sourceUrl } = footer;
  const resumeUrl = typeof resume === "object" ? resume?.url : undefined;
  const elsewhereLinks = [
    { href: githubUrl, label: "GitHub" },
    { href: linkedinUrl, label: "LinkedIn" },
    { href: sourceUrl, label: "Source code" },
  ];

  return (
    <footer
      className="site-footer relative z-6 bg-footer-ground pt-[clamp(32px,5svh,72px)] text-shirt
        [--accent:var(--color-shirt)] [--ground:var(--color-fold-deep)] [--ink-soft:rgb(240_239_234/0.7)]
        [--ink:var(--color-fold-light)] [--line:rgb(154_216_189/0.22)] [--wordmark-hot:224_243_84]
        [--wordmark-rest:154_216_189] supports-[animation-timeline:view()]:bg-transparent max-[900px]:pt-16
        dark:[--wordmark-hot:110_214_255]"
    >
      <FooterState />
      <div className="mx-auto w-content">
        <div className="grid grid-cols-2 border-y border-line max-[900px]:grid-cols-1">
          <div
            className="border-r border-line pt-[clamp(36px,4.5svh,72px)] pr-[clamp(32px,3.4vw,64px)]
              pb-[clamp(40px,5svh,76px)] max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:py-[9vw]
              max-[900px]:pr-0"
          >
            <p
              className="max-w-[20ch] font-display text-[clamp(40px,4.6vw,74px)]/[0.98] font-bold tracking-[-0.025em]
                [font-variation-settings:'wdth'_78,'opsz'_72] max-[900px]:text-[clamp(36px,10.5vw,60px)]"
            >
              {pitch}
            </p>
            <div className="mt-[clamp(24px,3.4svh,44px)] flex flex-wrap items-center gap-6">
              <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
                Book a call
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "link", className: "text-[17px] font-bold" })}
                >
                  Open the resume
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
          <div
            className="grid grid-cols-2 content-start gap-[clamp(24px,2vw,44px)] pt-[clamp(36px,4.5svh,72px)]
              pb-[clamp(40px,5svh,76px)] pl-[clamp(32px,3.4vw,64px)] max-[900px]:gap-[6vw] max-[900px]:py-[8vw]
              max-[900px]:pl-0"
          >
            <FooterColumn heading="On this site">
              {SITE_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={LINK_CLASS_NAME}>
                    {label}
                  </Link>
                </li>
              ))}
            </FooterColumn>
            <FooterColumn heading="Elsewhere">
              {elsewhereLinks.map(({ href, label }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS_NAME}>
                    {label}
                    <ArrowUpRight aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </FooterColumn>
          </div>
        </div>
        <div
          className="relative mt-[clamp(20px,3svh,48px)] mb-[clamp(10px,1.6svh,24px)] h-[clamp(150px,28svh,360px)]
            max-[900px]:mt-[7vw] max-[900px]:mb-[3vw] max-[900px]:h-[56vw]"
        >
          <span className="sr-only">{fullName}</span>
          <FooterWordmark fullName={fullName} />
        </div>
        <div
          className="flex flex-wrap justify-between gap-6 border-t border-line pt-[clamp(14px,1.8svh,24px)] pb-24
            text-[clamp(14px,0.95vw,16px)]/[1.4] font-medium text-ink-soft"
        >
          <span>
            © {copyrightYear} {fullName} · {BASE_LOCATION.name}
          </span>
          <Link
            href="/#hero"
            data-icon-fly="up"
            className={buttonVariants({ variant: "link", className: "text-shirt" })}
          >
            Back to top
            <ArrowUp aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div>
      <h2
        className="mb-[clamp(14px,1.6svh,24px)] font-body text-[clamp(15px,1.15vw,18px)]/[1.2] font-semibold
          tracking-normal text-ink"
      >
        {heading}
      </h2>
      <ul
        className="grid gap-2 font-body text-[clamp(19px,1.65vw,26px)]/[1.2] font-semibold max-[900px]:gap-3
          max-[900px]:text-[clamp(17px,4.6vw,24px)] [&>li]:py-1.5"
      >
        {children}
      </ul>
    </div>
  );
}
