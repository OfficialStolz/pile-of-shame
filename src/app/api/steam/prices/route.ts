import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const appids = searchParams.get("appids");
    const cc = searchParams.get("cc") || "us"; // Default to US currency

    if (!appids) {
        return NextResponse.json({ error: "AppIDs are required" }, { status: 400 });
    }

    try {
        // Steam Store API allows multiple appids, but limited.
        // We filter by price_overview to save bandwidth.
        const res = await fetch(
            `https://store.steampowered.com/api/appdetails?appids=${appids}&filters=price_overview&cc=${cc}`
        );

        if (!res.ok) {
            // If rate limited or error
            return NextResponse.json({ error: "Failed to fetch prices from Steam Store" }, { status: res.status });
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error("Error fetching prices:", error);
        return NextResponse.json({ error: "Failed to fetch prices" }, { status: 500 });
    }
}
