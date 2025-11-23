import { NextRequest, NextResponse } from "next/server";
import { ResolveVanityURLResponse, GetPlayerSummariesResponse } from "@/lib/steam-types";

const STEAM_API_KEY = process.env.STEAM_API_KEY;

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("query");

    if (!query) {
        return NextResponse.json({ error: "Query parameter is required" }, { status: 400 });
    }

    if (!STEAM_API_KEY) {
        return NextResponse.json({ error: "Server configuration error: Missing API Key" }, { status: 500 });
    }

    // Helper to extract ID/Vanity from URL or raw input
    let cleanQuery = query.trim();

    // Remove trailing slash
    if (cleanQuery.endsWith('/')) {
        cleanQuery = cleanQuery.slice(0, -1);
    }

    // Handle full URLs
    if (cleanQuery.includes("steamcommunity.com")) {
        if (cleanQuery.includes("/id/")) {
            cleanQuery = cleanQuery.split("/id/")[1];
        } else if (cleanQuery.includes("/profiles/")) {
            cleanQuery = cleanQuery.split("/profiles/")[1];
        }
    }

    // Check if it's a SteamID64 (17 digits)
    const isSteamId = /^\d{17}$/.test(cleanQuery);

    let steamId = cleanQuery;

    if (!isSteamId) {
        // Resolve Vanity URL
        try {
            const resolveRes = await fetch(
                `http://api.steampowered.com/ISteamUser/ResolveVanityURL/v0001/?key=${STEAM_API_KEY}&vanityurl=${cleanQuery}`
            );
            const resolveData: ResolveVanityURLResponse = await resolveRes.json();

            if (resolveData.response.success === 1 && resolveData.response.steamid) {
                steamId = resolveData.response.steamid;
            } else {
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }
        } catch (error) {
            return NextResponse.json({ error: "Failed to resolve Steam ID" }, { status: 500 });
        }
    }

    // Fetch Player Summary to get avatar and name
    try {
        const summaryRes = await fetch(
            `http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${STEAM_API_KEY}&steamids=${steamId}`
        );
        const summaryData: GetPlayerSummariesResponse = await summaryRes.json();

        if (summaryData.response.players.length > 0) {
            return NextResponse.json(summaryData.response.players[0]);
        } else {
            return NextResponse.json({ error: "User profile not found" }, { status: 404 });
        }
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch player summary" }, { status: 500 });
    }
}
