import { cn } from "@/lib/utils";

export function SectionTitle({
  id,
  lead,
  emphasis,
  className,
  emphasisClassName,
}: {
  id: string;
  lead: string;
  emphasis: string;
  className?: string;
  emphasisClassName?: string;
}) {
  return (
    <h2 id={id} className={cn("text-h1 uppercase [font-variation-settings:'wdth'_80,'opsz'_72]", className)}>
      <span
        className="mb-[0.12em] block text-[0.56em] leading-[1.08] font-[250] tracking-normal
          [font-variation-settings:'wdth'_100,'opsz'_48]"
      >
        {lead}
      </span>{" "}
      <span
        className={cn(
          `block text-[1.12em] leading-[0.86] font-extrabold tracking-tight
          [font-variation-settings:'wdth'_75,'opsz'_96]`,
          emphasisClassName,
        )}
      >
        {emphasis}
      </span>
    </h2>
  );
}
