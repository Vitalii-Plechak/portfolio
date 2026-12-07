export const SECTIONS = [
  { id: "hero", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "case-studies", label: "Case studies" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const INITIAL_SECTION_ID = SECTIONS[0].id;

export function getExperienceStopId(companySlug: string) {
  return `experience-${companySlug}`;
}
