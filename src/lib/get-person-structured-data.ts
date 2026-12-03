import { BASE_LOCATION } from "./base-location";
import { env } from "./env";
import { getSiteIdentity } from "./get-site-identity";
import { getSiteSettings } from "./get-site-settings";

export async function getPersonStructuredData() {
  const [{ fullName, role }, { footer }] = await Promise.all([getSiteIdentity(), getSiteSettings()]);

  return {
    "@type": "Person",
    name: fullName,
    jobTitle: role,
    url: env.siteOrigin,
    sameAs: [footer.githubUrl, footer.linkedinUrl],
    address: { "@type": "PostalAddress", addressLocality: BASE_LOCATION.name, addressRegion: BASE_LOCATION.province },
  };
}
