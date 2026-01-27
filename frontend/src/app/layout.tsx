import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cairo's Analytics",
  description: "Analytics platform for Cairo's Kitchen",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
