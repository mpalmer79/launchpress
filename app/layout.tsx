import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Launchpress",
  description: "Manage storefronts and orders."
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
