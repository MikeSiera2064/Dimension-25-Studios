import type { Metadata } from "next";
import "./globals.css";
import SmoothScrolling from "@/components/providers/SmoothScrolling";

export const metadata: Metadata = {
  metadataBase: new URL("https://d25.studio"),
  title: {
    default: "D25 | Independent Creative Technology Studio",
    template: "%s | D25 Studios",
  },
  description:
    "Dimension TwentyFive (D25) is an independent creative technology studio building brands, digital products, and visual experiences for ambitious businesses.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "D25 | Creativity Meets Engineering",
    description:
      "We build brands, digital products, and visual experiences for ambitious businesses across Nashik, Mumbai, Pune, and beyond.",
    type: "website",
    url: "https://d25.studio",
    siteName: "Dimension TwentyFive Studios",
  },
  twitter: {
    card: "summary_large_image",
    title: "D25 | Creativity Meets Engineering",
    description:
      "Independent creative technology studio uniting technology, design, and media production.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-primary selection:text-white">
        <SmoothScrolling>{children}</SmoothScrolling>
      </body>
    </html>
  );
}
