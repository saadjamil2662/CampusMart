import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { Suspense } from "react";
import { Notice } from "./_components/notice";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: "CampusMart · Student marketplace",
    template: "%s | CampusMart",
  },
  description:
    "Find books, tech and art supplies from student shops. Reserve online and collect on campus.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={GeistSans.className}>
        <Suspense>
          <Notice />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
