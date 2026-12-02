export function ContactLink({
  href,
  opensInNewTab,
  children,
}: {
  href: string;
  opensInNewTab?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      {...(opensInNewTab && { target: "_blank", rel: "noopener noreferrer" })}
      className="flex items-center justify-between border-b-[1.5px] border-line py-4 font-display
        text-[clamp(22px,2vw,30px)]/[1.1] font-bold transition-[padding,border-color] duration-250
        [font-variation-settings:'wdth'_85] after:font-sans after:transition-transform after:duration-250
        after:content-['→'] hover:border-ink hover:pl-2.5 hover:after:translate-x-1 motion-reduce:transition-none
        motion-reduce:after:transition-none"
    >
      <span>
        {children}
        {opensInNewTab && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
    </a>
  );
}
