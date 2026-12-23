import type { Metadata } from "next";
import "./globals.css";
import SmoothScrolling from "@/components/providers/SmoothScrolling";

export const metadata: Metadata = {
  title: "D25 | Building Digital Experiences That Scale",
  description: "D25 is a Creative Technology Studio helping businesses build, scale, and modernize their digital presence through design, development, AI solutions, and content production.",
  openGraph: {
    title: "D25 | Building Digital Experiences That Scale",
    description: "Creative Technology Studio for digital presence modernization.",
    type: "website",
    url: "https://d25.studio",
  },
  twitter: {
    card: "summary_large_image",
    title: "D25 | Building Digital Experiences That Scale",
    description: "Creative Technology Studio for digital presence modernization.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="antialiased"
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground font-sans selection:bg-accent selection:text-white">
        <SmoothScrolling>
          {children}
        </SmoothScrolling>
      </body>
    </html>
  );
}
