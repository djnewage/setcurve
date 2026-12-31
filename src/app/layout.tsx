import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Setcurve",
  description:
    "Shape the energy of the night and find the next track to match it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
