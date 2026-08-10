import type { Metadata } from "next";
import "./globals.css";
import VersionChecker from "@/components/VersionChecker";
import PageTracker from "@/components/PageTracker";
import CallbackWidget from "@/components/CallbackWidget";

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
        <PageTracker />
        <CallbackWidget />
        {children}
      </body>
    </html>
  );
}
