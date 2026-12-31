import type { Metadata } from "next";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Setcurve",
  description:
    "Shape the energy of the night and find the next track to match it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below sets the theme before React starts, so they can differ
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
