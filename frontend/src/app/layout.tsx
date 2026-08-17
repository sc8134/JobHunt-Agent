import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobHunt Agent",
  description: "AI job search agent — semantic ranking, real listings.",
  icons: { icon: "/logo.svg", shortcut: "/logo.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className="min-h-screen"
        style={{
          backgroundImage: "url('/bg-mountain.svg')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundAttachment: "fixed",
          backgroundRepeat: "no-repeat",
          backgroundColor: "#ddf1fd",
        }}
      >
        {children}
      </body>
    </html>
  );
}
