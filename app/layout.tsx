import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "./brand.css";
import "./globals.css";
import "./flow.css";
import { site, title, description } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  alternates: { canonical: site },
  icons: { icon: "/mark.svg", apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    title,
    description,
    url: site,
    siteName: "Bitop Cells",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Bitop Cells" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
