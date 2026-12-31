"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Bookmark, Link2, FolderOpen, Trash2 } from "lucide-react";
import { Context, useBuild, type Parts, type Snapshot } from "./build-fields";
import { encode, decode } from "./build-codec";
import s from "./build.module.css";
export { useBuild };

const globalKeys = [
  "instincts",
  "cooldown",
  "extension",
  "mode",
  "ap",
  "tree",
  "hp",
  "honor",
];
export function BuildProvider({
  children,
  hero = "fs",
}: {
  children: ReactNode;
  hero?: "fs" | "samurai" | "warg";
}) {
  const [idx, set] = useState(0),
    [parts, update] = useState<Parts>({}),
    [version, bump] = useState(0);
  const [kits, remember] = useState<Record<number, Parts>>({});
  const restore = useCallback((snapshot: Snapshot) => {
    set(snapshot.idx);
    update(snapshot.parts);
    bump((v) => v + 1);
  }, []);
  function pick(next: number) {
    if (idx === next) return;
    remember({ ...kits, [idx]: parts });
    const other = { ...kits[next] };
    for (const key of globalKeys) {
      delete other[key];
      if (Object.hasOwn(parts, key)) other[key] = parts[key];
    }
    restore({ idx: next, parts: other });
  }
  return (
    <Context.Provider
      value={{ hero, idx, parts, version, update, pick, restore }}
    >
      {children}
    </Context.Provider>
  );
}
type Entry = { name: string; code: string };
function load(storage: string): Entry[] {
  const data = JSON.parse(localStorage.getItem(storage) ?? "[]");
  if (
    !Array.isArray(data) ||
    !data.every(
      (x) => x && typeof x.name === "string" && typeof x.code === "string",
    )
  )
    throw Error();
  return data;
}
const titles = ["Старт", "Средний", "Высокий"];
export function BuildBar() {
  const { idx, parts, restore, hero } = useBuild();
  const storage = "rp:" + hero + ":builds:1";
  const [saved, list] = useState<Entry[]>([]),
    [mode, open] = useState(""),
    [name, rename] = useState(""),
    [msg, say] = useState(""),
    [link, show] = useState(""),
    [selected, select] = useState("");
  const code = encode({ idx, parts }, hero);
  useEffect(() => {
    function read() {
      try {
        list(load(storage));
      } catch {
        say("Сохранения браузера недоступны. Можно скопировать ссылку.");
      }
    }
    function receive() {
      if (!location.hash.startsWith("#build=")) return;
      try {
        const data = decode(location.hash.slice(7), hero);
        restore(data);
        say(
          "Открыта сборка по ссылке. Сохрани её, чтобы оставить в этом браузере.",
        );
      } catch {
        say("Ссылка повреждена или устарела. Текущая сборка не изменилась.");
      }
      open("");
      show("");

      requestAnimationFrame(() =>
        document
          .getElementById("equipment")
          ?.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    }
    read();
    receive();
    window.addEventListener("hashchange", receive);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("hashchange", receive);
      window.removeEventListener("storage", read);
    };
  }, [restore, hero, storage]);
  function write(next: Entry[]) {
    localStorage.setItem(storage, JSON.stringify(next));
    list(next);
    select("");
  }
  function save() {
    const title = name.trim();
    if (!title) return;
    try {
      decode(code, hero);
      const entries = load(storage);
      if (entries.some((x) => x.name === title)) {
        say("Это имя уже занято. Выбери другое название.");
        return;
      }
      write([{ name: title, code }, ...entries]);
      open("");
      say("«" + title + "» сохранена в этом браузере.");
    } catch {
      say("Не удалось сохранить сборку. Проверь доступ к хранилищу браузера.");
    }
  }
  async function copy() {
    open("");
    say("");
    try {
      decode(code, hero);
    } catch {
      say("Не удалось проверить сборку. Ссылка не создана.");
      return;
    }
    const url = location.origin + location.pathname + "#build=" + code;
    show(url);
    try {
      await navigator.clipboard.writeText(url);
      say("Ссылка скопирована. Она открывает эту версию сборки.");
    } catch {
      say("Выдели и скопируй ссылку ниже.");
    }
  }
  const url = link.endsWith("#build=" + code) ? link : "";
  function toggle(key: string) {
    open(mode === key ? "" : key);
    select("");
    show("");
    say("");
    rename("");
  }
  return (
    <div className={s.bar} id="my-build">
      <div className={s.line}>
        <div className={s.status}>
          <strong>Моя сборка</strong>
          <span>
            {titles[idx]} · {parts.pvp ? "PvP" : "Фарм"} ·{" "}
            <a href="#ap">{Number(parts.ap ?? 30) + 85} ур.</a> ·{" "}
            <a href="#honor">Почёт {Number(parts.hp ?? 12)}</a>
          </span>
        </div>
        <div className={s.buttons}>
          <button
            onClick={() => toggle("save")}
            aria-expanded={mode === "save"}
          >
            <Bookmark size={16} />
            Сохранить
          </button>
          <button onClick={copy}>
            <Link2 size={16} />
            Поделиться
          </button>
          <button
            onClick={() => toggle("library")}
            aria-expanded={mode === "library"}
          >
            <FolderOpen size={17} />
            Мои сборки · {saved.length}
          </button>
        </div>
      </div>
      {mode === "save" && (
        <div className={s.block}>
          <div className={s.line}>
            <input
              aria-label="Название сборки"
              placeholder={
                hero === "samurai"
                  ? "Например, Самурай · Знамение"
                  : "Например, ФС · фарм в пати"
              }
              maxLength={54}
              value={name}
              onChange={(e) => rename(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) save();
              }}
            />
            <button disabled={!name.trim()} onClick={save}>
              Сохранить копию
            </button>
          </div>
          <span>
            На этом устройстве сохранятся экипировка, улучшения, артефакты, AP и
            Почёт. После изменений сохрани новую копию.
          </span>
        </div>
      )}
      {mode === "library" && (
        <div className={s.block}>
          {!saved.length && (
            <span>
              Пока нет сохранённых сборок. Настрой персонажа и нажми
              «Сохранить».
            </span>
          )}
          {saved.map((x) => (
            <div className={s.line} key={x.name}>
              <strong>{x.name}</strong>
              <button
                onClick={() => {
                  try {
                    restore(decode(x.code, hero));
                    open("");
                    say("Открыта сборка «" + x.name + "».");
                  } catch {
                    say("Не удалось открыть эту версию сборки.");
                  }
                }}
              >
                Открыть
              </button>
              <button
                aria-label={"Удалить " + x.name}
                onClick={() => {
                  if (selected !== x.name) {
                    select(x.name);
                    return;
                  }
                  try {
                    write(load(storage).filter((y) => y.name !== x.name));
                    say("Сборка удалена.");
                  } catch {
                    say("Не удалось удалить сборку.");
                  }
                }}
              >
                <Trash2 size={15} />
                {selected === x.name ? "Подтвердить" : ""}
              </button>
            </div>
          ))}
        </div>
      )}
      <div role="status">
        {link && !url ? "Сборка изменилась. Скопируй новую ссылку." : msg}
      </div>
      {url && (
        <input
          readOnly
          aria-label="Ссылка на сборку"
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
