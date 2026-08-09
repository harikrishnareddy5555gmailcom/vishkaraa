import type { Metadata } from "next";
import "./globals.css";
import VersionChecker from "@/components/VersionChecker";

export const metadata: Metadata = {
  title: "VISHKARAA | Engineering Digital Growth",
  description:
    "Custom Web & Mobile Applications Built for Growing Businesses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <VersionChecker />
        {children}
      </body>
    </html>
  );
}
