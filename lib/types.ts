export type Group = { id: string; name: string; position: number };
export type Track = { id: string; group_id: string; name: string; position: number };
export type Entry = { id: string; track_id: string; date: string; note: string };
