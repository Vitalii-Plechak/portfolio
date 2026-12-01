export function SkipToContent({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="fixed inset-x-0 top-0 z-100 -translate-y-full bg-ink px-3.5 py-2.5 text-center text-ground
        transition-transform duration-300 ease-out focus:translate-y-0 motion-reduce:transition-none"
    >
      Skip to content
    </a>
  );
}
