const ESCAPER = "\\u003c";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replaceAll("<", ESCAPER);

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
