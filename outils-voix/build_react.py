#!/usr/bin/env python3
"""Génère les réactions (rire, sursaut, soupir...) dans la vraie voix de chaque personnage."""
import json, os, sys, wave, subprocess
sys.path.insert(0, ".")
from cast import CAST
from build_voices import synth, process

ROOT = "."
RAW = os.path.join(ROOT, "raw_react")
OUT = "../voix-off/react"
os.makedirs(RAW, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

# ce que chaque personnage dit pour chaque émotion
BASE = {
    "laugh":   "Ha ha ha !",
    "chuckle": "Hé hé hé.",
    "gasp":    "Oh !",
    "oh":      "Oh là là !",
    "huh":     "Hein ?",
    "think":   "Hmm…",
    "hum":     "Hmmm…",
    "win":     "Youpi !",
    "sad":     "Oh non…",
    "sigh":    "Pff…",
    "tsk":     "Tss.",
    "yum":     "Miam !",
    "gulp":    "Gulp.",
    "panic":   "Aah !",
    "giggle":  "Hi hi hi !",
    "scoff":   "Pff, ouais.",
}
# variantes de jeu par personnage
VAR = {
    "Sami":  {"laugh": "Hi hi hi !", "giggle": "Hi hi !", "win": "Youpi, youpi !",
              "panic": "Aah ! Aah !", "sad": "Oh non, non…", "yum": "Miam miam !"},
    "Sara":  {"laugh": "Ha ha.", "giggle": "Hi hi.", "scoff": "Pff. Sérieux ?",
              "sad": "Oh… non.", "tsk": "Tss, tss.", "huh": "Hein ? Vraiment ?"},
    "Karim": {"laugh": "Ha ha ha ha !", "giggle": "Hé hé !", "yum": "Miam ! Miam miam !",
              "panic": "Aah ! Au secours !", "gulp": "Gulp…", "win": "Youpi !"},
    "Mamie": {"laugh": "Ho ho ho.", "giggle": "Hi hi.", "sigh": "Oh… pff.",
              "sad": "Oh… mon petit.", "think": "Hmm… voyons.", "win": "Oh, bravo !"},
    "N":     {"laugh": "Ha ha.", "sigh": "Pff…", "sad": "Oh…", "think": "Hmm…"},
}

def main():
    manifest = {}
    for who, cfg in CAST.items():
        for kind, txt in BASE.items():
            text = VAR.get(who, {}).get(kind, txt)
            raw = os.path.join(RAW, f"{who}_{kind}.wav")
            mp3 = os.path.join(OUT, f"{who}_{kind}.mp3")
            synth(text, cfg, raw)
            dur = process(raw, mp3, cfg)
            manifest[f"{who}_{kind}"] = dict(who=who, kind=kind, dur=round(dur, 3), text=text)
            print(f"{who:<6}{kind:<9}{dur:5.2f}s  {text}")
    json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), ensure_ascii=False, indent=1)
    print(f"\n{len(manifest)} réactions")

if __name__ == "__main__":
    main()
