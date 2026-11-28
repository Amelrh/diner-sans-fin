#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Génère les répliques du niveau 5 avec EXACTEMENT le casting de l'intro.

Même chaîne que gen_n4_voices.py : Piper -> pitch/formants (ffmpeg)
-> égalisation/saturation (sox) -> loudnorm + mp3.
Sortie : ../voix-off/n5_XX.mp3 + mise à jour de manifest.json et durees.js
"""
import json, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
sys.path.insert(0, ROOT)

from cast import CAST
import build_voices as BV

OUT = os.path.join(ROOT, "..", "voix-off")
MAN = os.path.join(OUT, "manifest.json")
lines = json.load(open(os.path.join(ROOT, "lines-n5.json"), encoding="utf-8"))
manifest = json.load(open(MAN, encoding="utf-8"))

only = set(sys.argv[1:]) or None
done = 0
for L in lines:
    if only and L["id"] not in only:
        continue
    cfg = dict(CAST[L["who"]])
    cfg["model"] = os.path.join("models", cfg["model"])
    raw = os.path.join(BV.RAW, L["id"] + ".wav")
    mp3 = os.path.join(OUT, L["id"] + ".mp3")
    BV.synth(L["text"], cfg, raw)
    dur = BV.process(raw, mp3, cfg)
    manifest[L["id"]] = dict(who=L["who"], file="voix-off/" + L["id"] + ".mp3",
                             dur=round(dur, 3), text=L["text"])
    done += 1
    print(f"{L['id']:<8} {L['who']:<6} {dur:5.2f}s  {L['text'][:60]}", flush=True)

json.dump(manifest, open(MAN, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

js = ("/* généré par outils-voix/emit-manifests.py — ne pas éditer à la main */\n"
      "window.VOIX_OFF=" + json.dumps(
          {k: {"dur": v["dur"], "who": v["who"], "text": v["text"]}
           for k, v in manifest.items()},
          ensure_ascii=False, separators=(",", ":")) + ";\n")
open(os.path.join(OUT, "durees.js"), "w", encoding="utf-8").write(js)
print(f"\n{done} répliques niveau 5 générées · manifeste : {len(manifest)} entrées")
