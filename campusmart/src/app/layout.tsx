import localFont from "next/font/local";
import "./globals.css";
const space = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--space",
});
import { GeistSans } from "geist/font/sans";
import { Suspense } from "react";
import { Notice } from "./_components/notice";
export const metadata = {
  icons: { icon: "/bot.svg" },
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
      <body className={GeistSans.className + " " + space.variable}>
        <Suspense>
          <Notice />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
