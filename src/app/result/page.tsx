import { Suspense } from "react";
import { ResultClient } from "@/components/result-client";
import { Loader2 } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Your Pile of Shame - Steam Calculator",
    description: "Calculate the value of your unplayed Steam games.",
};

async function ResultContent({ steamId }: { steamId: string }) {
    // Fetch user profile server-side for initial render
    const res = await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/steam/user?query=${steamId}`);

    if (!res.ok) {
        return <div className="text-center p-10 text-red-500">User not found. Make sure profile is public.</div>;
    }

    const profile = await res.json();

    return <ResultClient profile={profile} />;
}

export default async function ResultPage(props: { searchParams: Promise<{ steamId?: string }> }) {
    const searchParams = await props.searchParams;
    const steamId = searchParams.steamId;

    return (
        <main className="min-h-screen p-4 md:p-8 pt-20">
            <Suspense fallback={
                <div className="flex items-center justify-center h-[50vh]">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                </div>
            }>
                {steamId ? <ResultContent steamId={steamId} /> : <div className="text-center p-10 text-red-500">No Steam ID provided.</div>}
            </Suspense>
        </main>
    );
}
