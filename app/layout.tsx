import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "./providers";
import "./globals.css";

// Both fonts are bundled with the app (SIL Open Font License), so nothing is fetched from Google.
const literata = localFont({
  src: [
    { path: "./fonts/literata-latin-opsz-normal.woff2", style: "normal", weight: "200 900" },
    { path: "./fonts/literata-latin-opsz-italic.woff2", style: "italic", weight: "200 900" },
  ],
  variable: "--font-literata",
  display: "swap",
});

const atkinson = localFont({
  src: [
    { path: "./fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2", style: "normal", weight: "200 800" },
    { path: "./fonts/atkinson-hyperlegible-next-latin-wght-italic.woff2", style: "italic", weight: "200 800" },
  ],
  variable: "--font-atkinson",
  display: "swap",
});

// Apply the saved theme before the first paint, so a dark page never flashes white.
const THEME_SCRIPT = `try{var t=localStorage.getItem("dibo-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export const metadata: Metadata = {
  title: { default: "Dìbò · Live polls for the owambe", template: "%s · Dìbò" },
  description:
    "Make a poll, put the QR code on the big screen, and watch the votes roll in. Guests vote from their phones, no sign-up.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f0e6" },
    { media: "(prefers-color-scheme: dark)", color: "#14110e" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the theme script sets data-theme before React loads.
    <html
      lang="en"
      className={`${literata.variable} ${atkinson.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} suppressHydrationWarning />
      </head>
      {/* suppressHydrationWarning: extensions like Grammarly add attributes to <body>. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
