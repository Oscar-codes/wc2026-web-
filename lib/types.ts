// Tipos espejo del contrato de wc2026-api (skill: references/contrato-api.md)

export type Tier = "base" | "silver" | "gold" | "holo";

export type Position = "Goalkeeper" | "Defence" | "Midfield" | "Offence" | "Unknown";

export type MatchStatus =
  | "SCHEDULED"
  | "TIMED"
  | "IN_PLAY"
  | "PAUSED"
  | "FINISHED"
  | "POSTPONED"
  | "CANCELLED";

export type Stage =
  | "GROUP_STAGE"
  | "LAST_32"
  | "LAST_16"
  | "QUARTER_FINALS"
  | "SEMI_FINALS"
  | "THIRD_PLACE"
  | "FINAL";

export interface PlayerStats {
  goals?: number;
  assists?: number;
  penalties?: number;
  played_matches?: number;
  yellow?: number;
  red?: number;
  matches_with_events?: number;
  max_goals_one_match?: number;
  clean_sheets?: number;
}

export interface TierUpgrade {
  tier: Tier;
  reason: string;
  match_id: number | null;
  at: string;
}

export interface AlbumStage {
  stage: Stage;
  total_slots: number;
  filled_slots: number;
  updated_at: string;
}

export interface AlbumResponse {
  completion: { completion_ratio: number; filled: number; total: number };
  stages: AlbumStage[];
  groups: { group_letter: string; teams: number }[];
}

export interface GroupTeam {
  team_id: number;
  fifa_code: string;
  name: string;
  group_letter: string;
  flag_url: string | null;
  crest_url: string | null;
  coach_name: string | null;
  position: number | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  points: number;
}

export interface Match {
  match_id: number;
  stage: Stage;
  group_letter: string | null;
  matchday: number | null;
  home_team_id: number | null;
  away_team_id: number | null;
  home_name?: string | null;
  away_name?: string | null;
  home_code?: string | null;
  away_code?: string | null;
  kickoff_utc: string;
  venue: string | null;
  status: MatchStatus;
  score_home: number | null;
  score_away: number | null;
  penalties_home: number | null;
  penalties_away: number | null;
}

export interface GroupResponse {
  group: string;
  teams: GroupTeam[];
  matches: Match[];
}

export interface SpecialCard {
  player_id: number;
  name: string;
  position: Position;
  shirt_number: number | null;
  tier: Tier;
  stats: PlayerStats;
  photo_url?: string | null;
  team_name: string;
  fifa_code: string;
  crest_url: string | null;
}

export interface RosterPlayer {
  player_id: number;
  name: string;
  position: Position;
  shirt_number: number | null;
  tier: Tier;
  stats: PlayerStats;
  photo_url?: string | null;
}

export interface TeamProfile {
  team_id: number;
  fifa_code: string;
  name: string;
  group_letter: string | null;
  flag_url: string | null;
  crest_url: string | null;
  coach_name: string | null;
  roster: RosterPlayer[];
  matches: Match[];
}

export type EventType =
  | "GOAL"
  | "OWN_GOAL"
  | "PENALTY_GOAL"
  | "YELLOW"
  | "RED"
  | "SUBSTITUTION"
  | "VAR"
  | "PENALTY_MISSED";

export interface MatchEvent {
  event_id: number;
  match_id: number;
  minute: number;
  injury_minute: number | null;
  event_type: EventType;
  team_id: number | null;
  player_id: number | null;
  player_name: string | null;
  team_code: string | null;
  detail: Record<string, unknown>;
}

export interface MomentumPoint {
  minute_bucket: number;
  home_score: number;
  away_score: number;
}

export interface MatchCenter extends Match {
  home_crest?: string | null;
  away_crest?: string | null;
  events: MatchEvent[];
  momentum: MomentumPoint[];
  narrative: { story_md: string; generated_at: string } | null;
}

export interface LeaderEntry extends SpecialCard {
  value: number;
}

export interface PositionLeader extends SpecialCard {
  score: number;
}

export interface StatLeaders {
  leaders: {
    goals: LeaderEntry[];
    assists: LeaderEntry[];
    clean_sheets: LeaderEntry[];
  };
  by_position: Record<Position, PositionLeader[] | undefined>;
}

export interface PlayerCardData extends SpecialCard {
  team_id: number;
  date_of_birth: string | null;
  nationality: string | null;
  photo_url: string | null;
  tier_history: TierUpgrade[];
  radar_stats: Record<string, number>;
  flag_url: string | null;
}
