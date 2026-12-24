import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Launchpress",
  description: "Manage private storefronts and orders."
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
