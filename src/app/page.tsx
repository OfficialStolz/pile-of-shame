"use client";

import { SteamInput } from "@/components/steam-input";
import { Gamepad2, TrendingDown, Wallet } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-secondary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-4xl w-full text-center space-y-12">

        {/* Hero Section */}
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm mb-4">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-sm font-medium text-red-200">{t.hero.warning}</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 drop-shadow-2xl">
            {t.hero.title_prefix} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-400 to-accent">{t.hero.title_suffix}</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t.hero.subtitle_prefix} <span className="text-destructive font-bold">{t.hero.subtitle_highlight}</span> {t.hero.subtitle_suffix}
          </p>
        </div>

        {/* Input Section */}
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          <SteamInput />
        </div>

        {/* Features / Social Proof */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <div className="p-6 rounded-2xl bg-card/50 border border-white/5 backdrop-blur-sm hover:bg-card/80 transition-colors">
            <Gamepad2 className="w-10 h-10 text-primary mb-4 mx-auto" />
            <h3 className="font-bold text-lg mb-2">{t.features.unplayed_title}</h3>
            <p className="text-sm text-muted-foreground">{t.features.unplayed_desc}</p>
          </div>
          <div className="p-6 rounded-2xl bg-card/50 border border-white/5 backdrop-blur-sm hover:bg-card/80 transition-colors">
            <Wallet className="w-10 h-10 text-accent mb-4 mx-auto" />
            <h3 className="font-bold text-lg mb-2">{t.features.wasted_title}</h3>
            <p className="text-sm text-muted-foreground">{t.features.wasted_desc}</p>
          </div>
          <div className="p-6 rounded-2xl bg-card/50 border border-white/5 backdrop-blur-sm hover:bg-card/80 transition-colors">
            <TrendingDown className="w-10 h-10 text-secondary mb-4 mx-auto" />
            <h3 className="font-bold text-lg mb-2">{t.features.guilt_title}</h3>
            <p className="text-sm text-muted-foreground">{t.features.guilt_desc}</p>
          </div>
        </div>

      </div>

      <footer className="absolute bottom-4 text-center text-xs text-muted-foreground/50">
        Not affiliated with Valve or Steam. Data provided by Steam Web API.
      </footer>
    </main>
  );
}
