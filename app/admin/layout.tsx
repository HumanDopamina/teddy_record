import type { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Teddy Record",
  description: "Panel privado de Teddy Record.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <>{children}</>;
}
