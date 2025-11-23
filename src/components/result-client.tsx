"use client";

import { useEffect, useState, useRef } from "react";
import { PlayerSummary, SteamGame } from "@/lib/steam-types";
import { Loader2, Share2, AlertTriangle, ShoppingCart } from "lucide-react";
import { toPng } from "html-to-image";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";

interface ResultClientProps {
    profile: PlayerSummary;
}

export function ResultClient({ profile }: ResultClientProps) {
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState("");
    const [games, setGames] = useState<SteamGame[]>([]);
    const [unplayedGames, setUnplayedGames] = useState<SteamGame[]>([]);
    const [totalValue, setTotalValue] = useState(0);
    const [currency, setCurrency] = useState("USD");
    const receiptRef = useRef<HTMLDivElement>(null);
    const { t } = useLanguage();
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch Games
                setStatus(t.result.scanning);
                const gamesRes = await fetch(`/api/steam/games?steamId=${profile.steamid}`);
                const gamesData = await gamesRes.json();

                if (!gamesData.games) {
                    throw new Error("No games found or profile is private.");
                }

                const allGames: SteamGame[] = gamesData.games;
                setGames(allGames);

                // 2. Filter Unplayed (0 minutes)
                // Some games have low playtime but effectively unplayed, but strict 0 is better for "Pile of Shame"
                const unplayed = allGames.filter((g) => g.playtime_forever === 0);
                setUnplayedGames(unplayed);

                if (unplayed.length === 0) {
                    setLoading(false);
                    return;
                }

                // 3. Fetch Prices
                setStatus(t.result.analyzing.replace("{count}", unplayed.length.toString()));

                // Batch requests to avoid URL length limits and rate limits
                // Steam Store API is strict. We'll try a small batch or just mock for now if it fails too much.
                // For this demo, we will fetch prices for the first 20-30 games to show the concept,
                // or we'd need a robust backend queue.
                // Strategy: Take top 50 unplayed games (by appid or random) to estimate/calculate.
                // Or just try to fetch as many as possible in chunks of 20.

                const chunks = [];
                const chunkSize = 20;
                // Limit to first 100 games to avoid massive wait times in this MVP
                const gamesToPrice = unplayed.slice(0, 100);

                for (let i = 0; i < gamesToPrice.length; i += chunkSize) {
                    chunks.push(gamesToPrice.slice(i, i + chunkSize));
                }

                let calculatedTotal = 0;
                let processedCount = 0;

                for (const chunk of chunks) {
                    const appids = chunk.map((g) => g.appid).join(",");
                    setStatus(t.result.calculating.replace("{current}", processedCount.toString()).replace("{total}", gamesToPrice.length.toString()));

                    try {
                        const pricesRes = await fetch(`/api/steam/prices?appids=${appids}`);
                        const pricesData = await pricesRes.json();

                        chunk.forEach(game => {
                            const priceInfo = pricesData[game.appid]?.data?.price_overview;
                            if (priceInfo) {
                                // priceInfo.final is in cents
                                calculatedTotal += priceInfo.final / 100;
                                game.price = priceInfo.final / 100;
                                game.price_formatted = priceInfo.final_formatted;
                                // Update currency from first result
                                if (processedCount === 0) setCurrency(priceInfo.currency);
                            }
                        });
                    } catch (e) {
                        console.error("Price fetch failed for chunk", e);
                    }

                    processedCount += chunk.length;
                    // Small delay to be nice to the API
                    await new Promise(r => setTimeout(r, 500));
                }

                setTotalValue(calculatedTotal);
                setLoading(false);

            } catch (error) {
                console.error(error);
                setStatus(t.result.error);
                setLoading(false);
            }
        };

        fetchData();
    }, [profile.steamid, t]);

    const downloadImage = async (full: boolean) => {
        // Temporarily expand if full is requested
        const wasExpanded = isExpanded;
        if (full && !wasExpanded) setIsExpanded(true);

        // Wait for render
        await new Promise(r => setTimeout(r, 100));

        if (receiptRef.current) {
            try {
                const dataUrl = await toPng(receiptRef.current, { cacheBust: true, pixelRatio: 2 });
                const link = document.createElement("a");
                link.download = `pile-of-shame-${profile.steamid}-${full ? 'full' : 'short'}.png`;
                link.href = dataUrl;
                link.click();
            } catch (err) {
                console.error("Failed to generate image", err);
            }
        }

        // Restore state
        if (full && !wasExpanded) setIsExpanded(false);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-xl font-mono text-primary animate-pulse">{status || t.result.scanning}</p>
            </div>
        );
    }

    const displayedGames = isExpanded ? unplayedGames : unplayedGames.slice(0, 5);

    return (
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-start pb-20">

            {/* The Receipt */}
            <div className="flex flex-col items-center space-y-6">
                <div
                    ref={receiptRef}
                    className="w-full max-w-sm bg-white text-black p-6 shadow-2xl relative font-mono text-sm leading-relaxed transform transition-all duration-500"
                    style={{
                        backgroundImage: "radial-gradient(#ddd 1px, transparent 1px)",
                        backgroundSize: "20px 20px"
                    }}
                >
                    {/* Receipt Header */}
                    <div className="text-center border-b-2 border-black pb-4 mb-4 border-dashed">
                        <h2 className="text-2xl font-black uppercase tracking-widest">{t.receipt.title}</h2>
                        <p className="text-xs text-gray-500">{t.receipt.subtitle}</p>
                        <p className="mt-2">{new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                        <p>ID: {profile.steamid}</p>
                    </div>

                    {/* User Info */}
                    <div className="flex items-center gap-3 mb-6">
                        <img src={profile.avatar} alt="Avatar" className="w-10 h-10 rounded-full border border-black grayscale" />
                        <div>
                            <p className="font-bold uppercase">{profile.personaname}</p>
                            <p className="text-xs">{t.receipt.hoarder}</p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="space-y-2 mb-6">
                        <div className="flex justify-between">
                            <span>{t.receipt.total_games}</span>
                            <span className="font-bold">{games.length}</span>
                        </div>
                        <div className="flex justify-between text-red-600 font-bold">
                            <span>{t.receipt.unplayed}</span>
                            <span>{unplayedGames.length}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>{t.receipt.potential}</span>
                            <span>100%</span>
                        </div>
                    </div>

                    {/* Games List */}
                    <div className="border-t-2 border-black border-dashed py-4 mb-4">
                        <p className="text-xs text-center mb-2 text-gray-500">{t.receipt.item_sample}</p>
                        {displayedGames.map(game => (
                            <div key={game.appid} className="flex justify-between text-xs mb-1">
                                <span className="truncate max-w-[180px]">{game.name}</span>
                                <span>{game.price_formatted || "???"}</span>
                            </div>
                        ))}

                        {!isExpanded && unplayedGames.length > 5 && (
                            <button
                                onClick={() => setIsExpanded(true)}
                                className="w-full text-center text-xs font-bold mt-2 hover:underline cursor-pointer"
                            >
                                {t.receipt.more.replace("{count}", (unplayedGames.length - 5).toString())} (Click to Expand)
                            </button>
                        )}
                    </div>

                    {/* Total */}
                    <div className="border-t-4 border-black pt-4 mb-8">
                        <div className="flex justify-between text-xl font-black">
                            <span>{t.receipt.total_wasted}</span>
                            <span>${totalValue.toFixed(2)} {currency}</span>
                        </div>
                        <p className="text-[10px] text-center mt-1 text-gray-500">{t.receipt.estimated}</p>
                    </div>

                    {/* Barcode */}
                    <div className="h-12 bg-black w-full mb-2"></div>
                    <p className="text-center text-xs tracking-[0.5em]">{t.receipt.thank_you}</p>

                    {/* Torn Effect Bottom */}
                    <div className="absolute -bottom-2 left-0 w-full h-4 bg-white"
                        style={{
                            clipPath: "polygon(0% 0%, 5% 100%, 10% 0%, 15% 100%, 20% 0%, 25% 100%, 30% 0%, 35% 100%, 40% 0%, 45% 100%, 50% 0%, 55% 100%, 60% 0%, 65% 100%, 70% 0%, 75% 100%, 80% 0%, 85% 100%, 90% 0%, 95% 100%, 100% 0%)"
                        }}>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-3 w-full max-w-sm">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="w-full py-2 text-sm text-muted-foreground hover:text-white transition-colors"
                    >
                        {isExpanded ? "Collapse Receipt" : "Show Full Receipt"}
                    </button>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => downloadImage(false)}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-secondary-foreground rounded-xl font-bold hover:bg-secondary/80 transition-all"
                        >
                            <Share2 className="w-4 h-4" />
                            Short
                        </button>
                        <button
                            onClick={() => downloadImage(true)}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/50"
                        >
                            <Share2 className="w-4 h-4" />
                            Long
                        </button>
                    </div>
                </div>
            </div>

            {/* Monetization / CTA */}
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-700 delay-300">
                <div className="bg-card border border-border p-8 rounded-3xl space-y-6 sticky top-24">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                        <AlertTriangle className="text-yellow-500" />
                        {t.result.damage_control}
                    </h3>
                    <p className="text-muted-foreground">
                        {t.result.damage_desc.replace("{amount}", `$${totalValue.toFixed(2)}`)}
                    </p>

                    <div className="space-y-4">
                        <a href="https://www.eneba.com/?af_id=antigravity" target="_blank" rel="noreferrer"
                            className="block w-full p-4 bg-[#4d1b7b] hover:bg-[#5e2196] text-white rounded-xl transition-all group relative overflow-hidden">
                            <div className="relative z-10 flex items-center justify-between">
                                <span className="font-bold text-lg">{t.result.eneba_btn}</span>
                                <ShoppingCart className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                        </a>

                        <a href="https://www.instant-gaming.com/?igr=antigravity" target="_blank" rel="noreferrer"
                            className="block w-full p-4 bg-[#ff5400] hover:bg-[#ff6a22] text-white rounded-xl transition-all group relative overflow-hidden">
                            <div className="relative z-10 flex items-center justify-between">
                                <span className="font-bold text-lg">{t.result.instant_btn}</span>
                                <ShoppingCart className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </a>
                    </div>
                </div>

                {/* Ad Placeholder */}
                <div className="w-full h-64 bg-secondary/10 rounded-xl border border-dashed border-secondary/30 flex items-center justify-center text-muted-foreground text-sm">
                    <p>{t.result.ad_space}</p>
                </div>
            </div>
        </div>
    );
}
