"""
Baut die App-Daten aus drei Quellen:
  1. BLS 4.0 (Bundeslebensmittelschlüssel, Max Rubner-Institut, CC BY 4.0) – Nährwerte je 100 g
  2. data/zutaten.csv – unsere Zutaten mit BLS-Code, Packungsgröße und Richtpreis
  3. data/rezepte.txt – unsere Rezepte (Mengen für 2 Portionen)

Ergebnis: src/data/generated/ingredients.ts und src/data/generated/recipes.ts

Nutzung:
  python3 scripts/build-data.py <Pfad zu BLS_4_0_Daten_2025_DE.xlsx>

Die BLS-Datei (14 MB) liegt nicht im Repo. Download: https://www.blsdb.de → „Download BLS-Daten“.
"""
import csv
import json
import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "generated"
SERVINGS = 2

# BLS-Spalten → unsere Nährwert-Felder (je 100 g)
NUTRIENTS = {
    "kcal": "ENERCC",
    "protein": "PROT625",
    "fat": "FAT",
    "carbs": "CHO",
    "fiber": "FIBT",
    "sugar": "SUGAR",
    "salt": "NACL",
}

MEAT = {"haehnchenbrust", "putenbrust", "rinderhack", "kochschinken"}
FISH = {"lachs", "seelachs", "thunfisch"}
ANIMAL = MEAT | FISH | {
    "milch", "joghurt", "skyr", "magerquark", "huettenkaese", "schmand", "sahne", "butter",
    "eier", "gouda", "mozzarella", "feta", "parmesan", "halloumi", "honig",
}
MEALS = {"frühstück": "breakfast", "hauptgericht": "main", "snack": "snack"}


def fail(msg: str) -> None:
    sys.exit(f"Fehler: {msg}")


def num(value) -> float:
    """BLS-Zellen können Text wie „<LOD or <LOQ“ (unter Nachweisgrenze) enthalten → 0."""
    try:
        return float(value or 0)
    except (TypeError, ValueError):
        return 0.0


def load_bls(path: Path, codes: set[str]) -> dict[str, dict[str, float]]:
    wb = openpyxl.load_workbook(path, read_only=True)
    ws = wb.active
    rows = ws.iter_rows(values_only=True)
    header = next(rows)
    col = {}
    for key, code in NUTRIENTS.items():
        idx = next((i for i, h in enumerate(header) if h and str(h).startswith(code + " ")), None)
        if idx is None:
            fail(f"BLS-Spalte {code} nicht gefunden")
        col[key] = idx
    out = {}
    for r in rows:
        if r[0] in codes:
            out[r[0]] = {k: num(r[i]) for k, i in col.items()}
    missing = codes - out.keys()
    if missing:
        fail(f"BLS-Codes nicht gefunden: {sorted(missing)}")
    return out


def load_ingredients() -> dict[str, dict]:
    lines = [l for l in (ROOT / "data" / "zutaten.csv").read_text(encoding="utf-8").splitlines() if l and not l.startswith("#")]
    items = {}
    for row in csv.DictReader(lines, delimiter=";"):
        items[row["id"]] = {
            "id": row["id"],
            "name": row["name"],
            "bls": row["bls"],
            "package": float(row["packung"]),
            "price": float(row["preis"]),
            "pieceWeight": float(row["stueck"]) if row["stueck"] else None,
            "aisle": row["abteilung"],
            "pantry": row["vorrat"] == "j",
        }
    return items


def load_recipes(ingredients: dict[str, dict]) -> list[dict]:
    text = (ROOT / "data" / "rezepte.txt").read_text(encoding="utf-8")
    blocks = [b for b in re.split(r"\n\s*\n", text) if b.strip() and not b.lstrip().startswith("#")]
    recipes = []
    for block in blocks:
        lines = [l.strip() for l in block.strip().splitlines() if not l.startswith("#")]
        if len(lines) != 3:
            fail(f"Rezept braucht genau 3 Zeilen:\n{block}")
        name, meal, minutes = [p.strip() for p in lines[0].split("|")]
        if meal not in MEALS:
            fail(f"Unbekannte Mahlzeit „{meal}“ bei {name}")
        items = []
        for part in lines[1].split(","):
            m = re.fullmatch(r"\s*(\w+)\s+([\d.]+)(st)?\s*", part)
            if not m:
                fail(f"Zutat nicht lesbar: „{part}“ bei {name}")
            iid, amount, piece = m.group(1), float(m.group(2)), bool(m.group(3))
            ing = ingredients.get(iid)
            if not ing:
                fail(f"Unbekannte Zutat „{iid}“ bei {name}")
            if piece and not ing["pieceWeight"]:
                fail(f"„{iid}“ hat kein Stückgewicht (bei {name})")
            grams = amount * ing["pieceWeight"] if piece else amount
            items.append({"id": iid, "grams": round(grams), **({"pieces": amount} if piece else {})})
        steps = [s.strip() for s in lines[2].split("|")]
        recipes.append({"name": name, "meal": MEALS[meal], "minutes": int(minutes), "items": items, "steps": steps})
    return recipes


def slug(name: str) -> str:
    s = name.lower().translate(str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"}))
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def main() -> None:
    if len(sys.argv) != 2:
        fail("Pfad zur BLS-Excel-Datei angeben")
    ingredients = load_ingredients()
    bls = load_bls(Path(sys.argv[1]), {i["bls"] for i in ingredients.values()})
    recipes = load_recipes(ingredients)

    used = {it["id"] for r in recipes for it in r["items"]}
    out_ings = []
    for ing in ingredients.values():
        if ing["id"] in used:
            out_ings.append({**{k: v for k, v in ing.items() if k != "bls"}, "per100g": {k: round(v, 2) for k, v in bls[ing["bls"]].items()}})

    out_recipes = []
    seen = set()
    for r in recipes:
        rid = slug(r["name"])
        if rid in seen:
            fail(f"Doppelter Rezeptname: {r['name']}")
        seen.add(rid)
        totals = {k: 0.0 for k in NUTRIENTS}
        price = 0.0
        for it in r["items"]:
            ing = ingredients[it["id"]]
            for k in totals:
                totals[k] += bls[ing["bls"]][k] * it["grams"] / 100
            price += ing["price"] * it["grams"] / ing["package"]
        ids = {it["id"] for it in r["items"]}
        diet = "meat" if ids & MEAT else "fish" if ids & FISH else "vegetarian" if ids & ANIMAL else "vegan"
        per = {k: round(v / SERVINGS) if k == "kcal" else round(v / SERVINGS, 1) for k, v in totals.items()}
        out_recipes.append({
            "id": rid, "name": r["name"], "meal": r["meal"], "minutes": r["minutes"], "servings": SERVINGS,
            "diet": diet, "pricePerServing": round(price / SERVINGS, 2), "perServing": per,
            "ingredients": r["items"], "steps": r["steps"],
        })

    OUT.mkdir(parents=True, exist_ok=True)
    head = "// Automatisch erzeugt von scripts/build-data.py – nicht von Hand ändern.\n"
    (OUT / "ingredients.ts").write_text(
        head + "// Nährwerte: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, CC BY 4.0.\n"
        "import type { Ingredient } from '../types';\n\n"
        f"export const INGREDIENTS: Ingredient[] = {json.dumps(out_ings, ensure_ascii=False, indent=1)};\n",
        encoding="utf-8",
    )
    (OUT / "recipes.ts").write_text(
        head + "import type { Recipe } from '../types';\n\n"
        f"export const RECIPES: Recipe[] = {json.dumps(out_recipes, ensure_ascii=False, indent=1)};\n",
        encoding="utf-8",
    )
    counts = {m: sum(1 for r in out_recipes if r["meal"] == m) for m in MEALS.values()}
    print(f"{len(out_recipes)} Rezepte {counts}, {len(out_ings)} Zutaten geschrieben nach {OUT}")


if __name__ == "__main__":
    main()
