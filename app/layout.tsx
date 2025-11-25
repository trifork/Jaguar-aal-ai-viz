import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trifork Repository Visualization",
  description: "Interactive visualization of Trifork's GitHub repositories with activity clustering, commit timelines, and contributor analysis",
  keywords: ["GitHub", "Visualization", "Data Analysis", "Trifork", "Repository Analytics"],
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
