export interface SteamGame {
    appid: number;
    name: string;
    playtime_forever: number;
    img_icon_url: string;
    playtime_windows_forever: number;
    playtime_mac_forever: number;
    playtime_linux_forever: number;
    rtime_last_played: number;
    // Custom fields we might add later
    price?: number;
    price_formatted?: string;
}

export interface GetOwnedGamesResponse {
    response: {
        game_count: number;
        games: SteamGame[];
    };
}

export interface ResolveVanityURLResponse {
    response: {
        steamid?: string;
        success: number;
        message?: string;
    };
}

export interface PlayerSummary {
    steamid: string;
    personaname: string;
    profileurl: string;
    avatar: string;
    avatarmedium: string;
    avatarfull: string;
    personastate: number;
    communityvisibilitystate: number;
    profilestate: number;
    lastlogoff: number;
    commentpermission: number;
}

export interface GetPlayerSummariesResponse {
    response: {
        players: PlayerSummary[];
    };
}
