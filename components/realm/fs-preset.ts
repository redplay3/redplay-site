import warg from "../main-equipment/warg-catalog.json";
import leather from "../main-equipment/samurai-catalog.json";
import { items, loadouts } from "./spectral-items";
import { armor, type Slot, type Preset } from "../main-equipment/equipment";
type Item = keyof typeof items;
export function fsPreset(idx: number, hero = "fs") {
  const groups = loadouts[idx];
  const preset: Preset = {};
  function put(id: Item, slot: Slot, slug: string, value = 0) {
    preset[id] = { slot, slug, value };
  }
  const weapon = groups[0][0];
  put(
    weapon,
    "weapon",
    [
      "zaklinatel-pocheta",
      "zaklinatel-bezmyatezhnogo",
      "krovavoe-vozmezdie-bezmyatezhnogo",
    ][idx],
    [0, 15, 30][idx],
  );
  put(
    idx ? "levi" : "sigil",
    "sigil",
    idx ? "simvol-leviafana" : "simvol-pocheta",
  );
  armor.forEach((slot, i) =>
    put(
      groups[1][i],
      slot,
      [
        [
          "diadema-pocheta",
          "usilennaya-diadema-leviafana",
          "krovavaya-diadema-leviafana",
        ],
        [
          "tunika-pocheta",
          "usilennaya-tunika-leviafana",
          "krovavaya-tunika-leviafana",
        ],
        [
          "shtany-pocheta",
          "usilennye-shtany-leviafana",
          "krovavye-shtany-leviafana",
        ],
        [
          "perchatki-pocheta",
          "usilennye-perchatki-leviafana",
          "krovavye-perchatki-leviafana",
        ],
        [
          "botinki-pocheta",
          "usilennye-botinki-leviafana",
          "krovavye-botinki-leviafana",
        ],
      ][i][idx],
      [0, 8, 10][idx],
    ),
  );
  if (hero === "fs")
    put("cloak", "cloak", idx ? "plasch-adena" : "plasch-pocheta");
  else
    put(
      "cloak",
      "cloak",
      ["plasch-pocheta", "plasch-elmora", "legendarnyy-plasch-elmora"][idx],
      [0, 10, 15][idx],
    );

  const grades = [0, 8, 0];
  put(
    idx ? "valakas" : "necklace",
    "neck",
    [
      "blagoslovennoe-ozherele-pocheta",
      "ozherele-angela",
      "ozherele-temnogo-drakona",
    ][idx],
    grades[idx],
  );
  put(
    "ear",
    "ear",
    [
      "blagoslovennaya-serga-pocheta",
      "serga-padshego-angela",
      "serga-padshego-angela-tmy",
    ][idx],
    grades[idx],
  );
  put(
    idx ? "anth" : "zaken",
    "ear",
    ["serga-angela", "serga-lindviora", "serga-temnogo-drakona"][idx],
    [6, 0, 0][idx],
  );
  put(
    "ring",
    "ring",
    ["kolco-angela", "kolco-angela", "kolco-temnogo-drakona"][idx],
    [6, 8, 0][idx],
  );
  put(
    "baium",
    "ring",
    [
      hero === "fs" ? "kolco-iskatelya-istiny" : "kolco-vlastnogo-pravitelya",
      "kolco-padshego-angela",
      "kolco-padshego-angela-tmy",
    ][idx],
    grades[idx],
  );
  put(
    "bracelet",
    "bracelet",
    [
      "stalnoy-braslet",
      "uluchshennyy-braslet-karli",
      "braslet-karli-isklyuchitelnogo-kachestva",
    ][idx],
    [0, 5, 10][idx],
  );
  put(idx ? "benir12" : "benir", "benir", "talisman-benira", idx ? 12 : 1);
  put("sayha", "sayha", "talisman-sayhi", 8);
  put(
    "artifact",
    "book",
    [
      "kniga-artefaktov-ur-1",
      "isklyuchitelnaya-kniga-artefaktov",
      "serebristaya-kniga-artefaktov",
    ][idx],
    [0, 0, 10][idx],
  );
  put("seed", "seed", "braslet-semeni-isklyuchitelnogo-kachestva-ur-4");
  put("dye", "dye", "kraska-eratony-mag-atk", 1);
  put("power", "dye", "kraska-eratony-moschnost-mag-umeniy", 1);
  put("crit", "dye", "kraska-eratony-sila-mag-krit-atk", 1);
  if (hero !== "fs")
    for (const [key, c] of Object.entries(preset)) {
      if (!c || !Object.hasOwn(leather, c.slot)) continue;
      const i =
        c.slot === "dye" ? (key === "power" ? 1 : key === "crit" ? 2 : 0) : idx;
      c.slug =
        hero === "warg" && Object.hasOwn(warg, c.slot)
          ? warg[c.slot as keyof typeof warg][i].slug
          : leather[c.slot as keyof typeof leather][i].slug;
    }
  return preset;
}
