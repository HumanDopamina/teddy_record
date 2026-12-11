import type { Metadata } from "next";
import { Anton, Permanent_Marker, Space_Grotesk } from "next/font/google";
import "./globals.css";

const bodyFont = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

const headingFont = Anton({
  variable: "--font-heading",
  weight: "400",
  subsets: ["latin"],
});

const markerFont = Permanent_Marker({
  variable: "--font-marker",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Teddy Record | Vinilos, CDs y Merch",
  description: "Teddy Record — vinilos, CDs, merch y accesorios.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${bodyFont.variable} ${headingFont.variable} ${markerFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
