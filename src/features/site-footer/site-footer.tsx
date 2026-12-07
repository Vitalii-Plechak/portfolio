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
      className="site-footer relative z-6 bg-footer-ground pt-section text-shirt [--accent:var(--color-shirt)]
        [--ground:var(--color-fold-deep)] [--ink-soft:rgb(240_239_234/0.76)] [--ink:var(--color-fold-light)]
        [--line:rgb(154_216_189/0.22)] [--wordmark-hot:224_243_84] [--wordmark-rest:154_216_189]
        supports-[animation-timeline:view()]:bg-transparent max-md:pt-16 dark:[--wordmark-hot:110_214_255]"
    >
      <FooterState />
      <div className="mx-auto w-content">
        <div className="grid grid-cols-2 border-y border-line max-md:grid-cols-1">
          <div
            className="border-r border-line py-section pr-8 max-md:border-r-0 max-md:border-b max-md:py-9 max-md:pr-0
              xl:pr-12"
          >
            <p className="max-w-[20ch] font-display text-h1 [font-variation-settings:'wdth'_78,'opsz'_72]">{pitch}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
                Book a call
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "link", className: "text-h6 font-bold" })}
                >
                  Open the resume
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
          <div
            className="grid grid-cols-2 content-start gap-8 py-section pl-8 max-md:gap-6 max-md:py-8 max-md:pl-0
              xl:pl-12"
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
        <div className="relative mt-6 mb-3.5 h-[clamp(150px,28svh,360px)] max-md:mt-7 max-md:mb-3 max-md:h-[56vw]">
          <span className="sr-only">{fullName}</span>
          <FooterWordmark fullName={fullName} />
        </div>
        <div
          className="flex flex-wrap justify-between gap-6 border-t border-line pt-4 pb-24 text-small font-medium
            text-ink-soft"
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
      <h2 className="mb-3.5 font-body text-h6 tracking-normal text-ink">{heading}</h2>
      <ul className="grid gap-2 font-body text-h5 max-md:gap-3 [&>li]:py-1.5">{children}</ul>
    </div>
  );
}
