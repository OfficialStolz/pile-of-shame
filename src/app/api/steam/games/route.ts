import { NextRequest, NextResponse } from "next/server";
import { GetOwnedGamesResponse } from "@/lib/steam-types";

const STEAM_API_KEY = process.env.STEAM_API_KEY;

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const steamId = searchParams.get("steamId");

    if (!steamId) {
        return NextResponse.json({ error: "Steam ID is required" }, { status: 400 });
    }

    if (!STEAM_API_KEY) {
        return NextResponse.json({ error: "Server configuration error: Missing API Key" }, { status: 500 });
    }

    try {
        const res = await fetch(
            `http://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${STEAM_API_KEY}&steamid=${steamId}&include_appinfo=1&include_played_free_games=0&format=json`
        );
        const data: GetOwnedGamesResponse = await res.json();

        return NextResponse.json(data.response);
    } catch (error) {
        console.error("Error fetching games:", error);
        return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
    }
}
