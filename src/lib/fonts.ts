import localFont from "next/font/local";

const bricolageGrotesque = localFont({
  src: "./fonts/bricolage-grotesque.woff2",
  weight: "200 800",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  variable: "--font-bricolage-grotesque",
});

const cormorantGaramond = localFont({
  src: "./fonts/cormorant-garamond-italic.woff2",
  weight: "500 600",
  style: "italic",
  variable: "--font-cormorant-garamond",
});

const hankenGrotesk = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "400 700",
  variable: "--font-hanken-grotesk",
});

export const FONT_VARIABLES = [bricolageGrotesque, cormorantGaramond, hankenGrotesk]
  .map((font) => font.variable)
  .join(" ");
