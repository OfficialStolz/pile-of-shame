import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { LanguageProvider } from "@/lib/language-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pile of Shame - Steam Calculator",
  description: "Calculate the value of your unplayed Steam games.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <LanguageProvider>
          <Navbar />

          <div className="flex flex-1 pt-20"> {/* Added pt-20 for Navbar space */}

            {/* Left Ad Space (Desktop Only) */}
            <aside className="hidden 2xl:flex w-[200px] flex-col items-center justify-start pt-10 border-r border-white/5 bg-black/20">
              <div className="w-[160px] h-[600px] bg-white/5 border border-dashed border-white/10 flex items-center justify-center text-xs text-muted-foreground text-center p-4">
                Ad Space (Left Skyscraper)
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 relative">
              {children}
            </div>

            {/* Right Ad Space (Desktop Only) */}
            <aside className="hidden 2xl:flex w-[200px] flex-col items-center justify-start pt-10 border-l border-white/5 bg-black/20">
              <div className="w-[160px] h-[600px] bg-white/5 border border-dashed border-white/10 flex items-center justify-center text-xs text-muted-foreground text-center p-4">
                Ad Space (Right Skyscraper)
              </div>
            </aside>

          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
