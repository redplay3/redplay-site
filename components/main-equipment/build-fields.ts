"use client";
import {
  createContext,
  useContext,
  type SetStateAction,
  type Dispatch,
} from "react";
export type Parts = Record<string, unknown>;
export type Snapshot = { idx: number; parts: Parts };
type Store = Snapshot & {
  hero: "fs" | "samurai" | "warg";
  pick: (idx: number) => void;
  version: number;
  update: Dispatch<SetStateAction<Parts>>;
  restore: (s: Snapshot) => void;
};
export const Context = createContext<Store | null>(null);
export function useBuild() {
  const store = useContext(Context);
  if (!store) throw Error("Missing build");
  return store;
}
export function usePart<T>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const { parts, update } = useBuild();
  const read = (p: Parts) => (Object.hasOwn(p, key) ? (p[key] as T) : initial);
  return [
    read(parts),
    (next) =>
      update((old) => ({
        ...old,
        [key]:
          typeof next === "function" ? (next as (v: T) => T)(read(old)) : next,
      })),
  ];
}
