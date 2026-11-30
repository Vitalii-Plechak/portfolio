import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vitalii Plechak",
};

export default function FrontendLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
