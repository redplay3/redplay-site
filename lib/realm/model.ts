export const editions = [
  "Все версии",
  "Main",
  "Essence",
  "Basic и Lite",
  "Special",
];
export const keys = ["all", "main", "essence", "basic", "special"];
export const heroes = [
  ["samurai", "Самурай", "самура|samurai", "1"],
  ["spectral-master", "Владыка Теней Веньо", "владык[аиу] теней|сумм?онер|spectral master|веньо|(^| )фс( |$)", "1"],
  ["warg", "Варг", "варг|warg|wolf waker", "1"],
];
export const classes = (e: number) =>
  heroes.filter((h) => !e || h[3].includes(String(e)));
export const heroMatch = (text: string, id: string) => {
  const h = heroes.find((x) => x[0] === id);
  return !id || (!!h && new RegExp(h[2], "i").test(text + " "));
};
export const classUrl = (e: number, id: string) =>
  "/lineage-2/classes/" + keys[e] + "/" + id;
export const labels = [
  "Комфорт на старте",
  "Соло-фарм",
  "Массовое PvP",
  "Выживаемость",
  "Доступность экипировки",
  "Автоохота",
];
export type Video = {
  id: string;
  title: string;
  publishedAt: string;
  editions: string[];
  kind: string;
  seconds: number;
  likes: number | null;
  views: number | null;
  embeddable: boolean;
  chapters?: [number, string][];
};
export const time = (s: number) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .slice(s >= 3600 ? 0 : 1)
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export const day = (s: string) =>
  new Date(s).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Moscow",
  });
export const dateKey = (d = new Date()) =>
  d.toLocaleDateString("sv-SE", { timeZone: "Europe/Kyiv" });
export const has = (v: Video, e: number) => !e || v.editions.includes(keys[e]);
export type Entry = {
  title: string;
  path: string;
  day: string;
  versions: number[];
  cover: string;
  summary: string;
  parts: { name: string; text: string; changes: string[][] }[];
  status: string;
};
export type Log = {
  id: string;
  name: string;
  day: string;
  edition: number;
  hero: string;
  server: string;
  values: Record<string, string>;
};
export type Store = {
  returns?: Record<number, { hero: string; server: string }>;
  runs?: Log[];
  gear?: Log[];
  favorite?: string;
  start?: string;
  levels?: Record<string, string>;
};
export type Profile = {
  edition: number;
  server: string;
  hero: string;
  nickname?: string;
};
export type Bridge = {
  profile: Profile;
  registered: boolean;
  videos: Video[];
  store: Store;
  put: (v: Store) => void;
  claimed: string[];
  ready: boolean;
  failed: boolean;
};
