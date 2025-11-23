"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";

export function SteamInput() {
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const { t } = useLanguage();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        setLoading(true);
        setError("");

        try {
            // Resolve the input to a Steam ID
            const res = await fetch(`/api/steam/user?query=${encodeURIComponent(input)}`);
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error === "User not found" ? t.input.error_user_not_found : t.input.error_generic);
            }

            // Redirect to result page with the resolved Steam ID
            router.push(`/result?steamId=${data.steamid}`);
        } catch (err: any) {
            setError(err.message || t.input.error_generic);
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md mx-auto space-y-4">
            <form onSubmit={handleSubmit} className="relative">
                <div className="relative flex items-center">
                    <Search className="absolute left-4 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={t.input.placeholder}
                        className={cn(
                            "w-full h-14 pl-12 pr-4 rounded-xl bg-secondary/10 border border-border",
                            "text-lg placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
                            "transition-all duration-300 hover:bg-secondary/20"
                        )}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input}
                        className={cn(
                            "absolute right-2 h-10 px-6 rounded-lg font-bold text-sm uppercase tracking-wider",
                            "bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed",
                            "transition-all duration-300 shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(139,92,246,0.5)]"
                        )}
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t.input.button}
                    </button>
                </div>
            </form>

            {error && (
                <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                </div>
            )}

            <p className="text-xs text-center text-muted-foreground">
                {t.input.hint}
            </p>
        </div>
    );
}
