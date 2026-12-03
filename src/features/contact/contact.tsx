import { SectionTitle } from "@/components/ui/section-title";
import { getHomePage } from "@/lib/get-home-page";
import { getSiteSettings } from "@/lib/get-site-settings";

import { ContactLink } from "./contact-link";
import { ContactForm } from "./contact-form";

export async function Contact({ children }: { children?: React.ReactNode }) {
  const [{ contact }, { email, bookingUrl, resume }] = await Promise.all([getHomePage(), getSiteSettings()]);
  const { titleLead, titleEmphasis, statement } = contact;
  const resumeUrl = typeof resume === "object" ? resume?.url : undefined;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="min-h-[170svh] in-data-footer-near:opacity-[calc(1_-_var(--footer-mix)_*_1.4)] max-[900px]:min-h-svh"
    >
      <div
        className="mx-auto grid w-content content-center py-35 pb-37.5 max-[900px]:py-30 max-[900px]:pb-32.5
          min-[901px]:sticky min-[901px]:top-0 min-[901px]:min-h-svh min-[901px]:grid-cols-[1.15fr_0.85fr]"
      >
        <div>
          <SectionTitle
            id="contact-title"
            lead={titleLead}
            emphasis={titleEmphasis}
            className="text-[clamp(56px,6.6vw,112px)]"
            emphasisClassName="animate-title-pop"
          />
          <p
            className="mt-6.5 max-w-[30ch] font-display text-[clamp(19px,1.45vw,23px)]/[1.38] font-medium
              tracking-[-0.005em] [font-variation-settings:'wdth'_90,'opsz'_32]"
          >
            {statement}
          </p>
          <h3 className="sr-only">Contact links</h3>
          <ul className="mt-8.5 grid max-w-130 gap-1">
            <li>
              <ContactLink href={bookingUrl} opensInNewTab>
                Book a call
              </ContactLink>
            </li>
            <li>
              <ContactLink href={`mailto:${email}`}>Write an email</ContactLink>
            </li>
            {resumeUrl && (
              <li>
                <ContactLink href={resumeUrl} opensInNewTab>
                  Open the resume
                </ContactLink>
              </li>
            )}
          </ul>
          <div className="mt-6 max-w-130">
            <h3 className="py-3 font-body text-[17px]/none font-bold tracking-normal">Or send a message from here</h3>
            <ContactForm />
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
