import csv
import json
from collections import Counter
from decimal import Decimal
from pathlib import Path

base = Path(__file__).parent
with (base / "data/dechets.csv").open(encoding="utf-8-sig") as fichier:
    rows = list(csv.DictReader(fichier))

with (base / "data/departements.geojson").open() as fichier:
    geo = json.load(fichier)

codes = {d["properties"]["code"] for d in geo["features"]}
deee = [r for r in rows if r["L_TYP_REG_DECHET"] == "DEEE"]
annees = sorted({r["ANNEE"] for r in deee})
assert annees == ["2009", "2011", "2013", "2015", "2017", "2019", "2021"]
assert len(codes) == len(geo["features"]) == 96
assert {"01", "2A", "2B"} <= codes

metropole = [r for r in deee if r["C_DEPT"] in codes]
cles = Counter((r["C_DEPT"], r["ANNEE"]) for r in metropole)
assert len(cles) == 672
assert all(n == 1 for n in cles.values())
assert set(cles) == {(code, annee) for code in codes for annee in annees}

print(f"{len(rows)} lignes, {len(deee)} DEEE, {len(metropole)} DEEE métropolitaines")
for annee in annees:
    data = [r for r in metropole if r["ANNEE"] == annee]
    vals = [Decimal(r["TONNAGE_T"].replace(",", ".")) for r in data]
    assert len(vals) == 96 and all(v.is_finite() and v >= 0 for v in vals)
    print(annee, ":", len(vals), "départements | min", min(vals),
          "| max", max(vals), "| total", sum(vals))

print("OK : années, codes, jointure, unicité et tonnages.")
