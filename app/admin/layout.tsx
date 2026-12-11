import type { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  description: "Panel privado de la tienda de música.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <>{children}</>;
}
