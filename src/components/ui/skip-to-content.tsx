export function SkipToContent({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:fixed focus:inset-x-0 focus:top-0 focus:z-100 focus:bg-ink focus:px-3.5
        focus:py-2.5 focus:text-center focus:text-ground"
    >
      Skip to content
    </a>
  );
}
