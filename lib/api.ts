// Único punto de acceso a datos. El frontend JAMÁS llama APIs externas:
// solo a wc2026-api (la DB es la frontera).
import type {
  AlbumResponse,
  GroupResponse,
  Match,
  MatchCenter,
  PlayerCardData,
  SpecialCard,
  StatLeaders,
  TeamProfile,
  Tier,
} from "@/lib/types";

// 127.0.0.1 explícito: "localhost" puede resolver a ::1 (IPv6) en Node
// y uvicorn escucha en IPv4 → ECONNREFUSED intermitente en el build
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8010";

async function get<T>(path: string, revalidate: number): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    next: { revalidate },
  });
  if (!res.ok) {
    throw new Error(`API ${res.status} en ${path}`);
  }
  return res.json() as Promise<T>;
}

// ISR: 300s álbum, 600s cards; 60s en vistas con partidos (torneo en vivo)
export const getAlbum = () => get<AlbumResponse>("/album", 300);

export const getGroup = (letter: string) =>
  get<GroupResponse>(`/album/groups/${letter}`, 60);

export const getSpecialCards = (tier?: Tier, limit = 24) =>
  get<{ cards: SpecialCard[] }>(
    `/cards/special?limit=${limit}${tier ? `&tier=${tier}` : ""}`,
    600,
  );

export const getPlayerCard = (playerId: number) =>
  get<PlayerCardData>(`/cards/players/${playerId}`, 600);

export const getTeam = (teamId: number) =>
  get<TeamProfile>(`/teams/${teamId}`, 600);

export const getMatches = (stage?: string) =>
  get<{ matches: Match[] }>(`/matches${stage ? `?stage=${stage}` : ""}`, 60);

export const getMatch = (matchId: number) =>
  get<MatchCenter>(`/matches/${matchId}`, 60);

export const getStatLeaders = () => get<StatLeaders>("/stats/leaders", 600);

export const getTeamCards = async (teamId: number) => {
  const team = await getTeam(teamId);
  return team.roster.filter((p) => p.tier !== "base");
};
