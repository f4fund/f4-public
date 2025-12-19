import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "F4 Fund",
  description: "Venture capital powered by intelligence",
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
