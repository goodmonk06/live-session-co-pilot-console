import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Live Session Co-Pilot Console",
  description: "AI-powered console for live session facilitation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
