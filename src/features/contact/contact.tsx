import { SectionTitle } from "@/components/ui/section-title";
import { getHomePage } from "@/lib/get-home-page";
import { getSiteSettings } from "@/lib/get-site-settings";

import { ContactForm } from "./contact-form";
import { ContactLink } from "./contact-link";
import { ContactOptionsTool } from "./contact-options-tool";

export async function Contact({ children }: { children?: React.ReactNode }) {
  const [{ contact }, { email, bookingUrl, resume, footer }] = await Promise.all([getHomePage(), getSiteSettings()]);
  const { titleLead, titleEmphasis, statement } = contact;
  const resumeUrl = typeof resume === "object" ? resume?.url : undefined;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="min-h-[170svh] in-data-footer-near:opacity-[calc(1-var(--footer-mix)*1.4)] max-md:min-h-svh"
    >
      <div
        className="mx-auto grid w-content content-center py-35 pb-37.5 max-md:py-30 max-md:pb-32.5 md:sticky md:top-0
          md:min-h-svh md:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr]"
      >
        <div className="md:pr-6 lg:pr-0">
          <SectionTitle
            id="contact-title"
            lead={titleLead}
            emphasis={titleEmphasis}
            className="text-display"
            emphasisClassName="animate-title-pop"
          />
          <p className="mt-6.5 max-w-[30ch] font-display text-lead [font-variation-settings:'wdth'_90,'opsz'_32]">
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
            <h3 className="py-3 font-body text-h6 leading-none font-bold tracking-normal">
              Or send a message from here
            </h3>
            <ContactForm />
          </div>
          {children}
          <ContactOptionsTool bookingUrl={bookingUrl} email={email} linkedinUrl={footer.linkedinUrl} />
        </div>
      </div>
    </section>
  );
}
