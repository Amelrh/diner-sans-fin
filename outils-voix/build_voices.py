#!/usr/bin/env python3
"""Fabrique les voix du Dîner qui ne finit jamais.

Pipeline : Piper (TTS neuronal français) -> pitch/formant shift (ffmpeg)
-> égalisation + saturation + reverb (sox) -> mp3 44.1 kHz.
Chaque personnage = une vraie voix humaine, transformée en voix de cartoon.
"""
import json, os, subprocess, sys, wave, math

ROOT = "."
RAW = os.path.join(ROOT, "raw")
OUT = "../voix-off"
os.makedirs(RAW, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

# --- casting : modèle, locuteur, débit, hauteur (demi-tons), chaîne sox ------
from cast import CAST

def synth(text, cfg, dst):
    from piper import PiperVoice, SynthesisConfig
    if not hasattr(synth, "cache"):
        synth.cache = {}
    key = (cfg["model"], cfg["speaker"])
    if key not in synth.cache:
        v = PiperVoice.load(os.path.join(ROOT, cfg["model"] + ".onnx"))
        synth.cache[key] = v
    v = synth.cache[key]
    sc = SynthesisConfig(
        speaker_id=v.config.speaker_id_map.get(cfg["speaker"]) if cfg["speaker"] else None,
        length_scale=cfg["length"], noise_scale=cfg["noise"], noise_w_scale=cfg["noisew"],
        normalize_audio=True, volume=0.95,
    )
    with wave.open(dst, "wb") as wf:
        v.synthesize_wav(text, wf, syn_config=sc)

def sr_of(path):
    with wave.open(path) as w:
        return w.getframerate()

def process(src, dst_mp3, cfg):
    sr = sr_of(src)
    r = 2 ** (cfg["pitch"] / 12.0)
    tempo = 1.0 / r * cfg["tempo"]
    # 1) pitch + formants via resample, durée conservée via atempo
    tmp1 = src.replace(".wav", "_p.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src,
                    "-af", f"asetrate={sr}*{r:.6f},aresample=48000,atempo={tempo:.6f}",
                    "-ac", "1", tmp1], check=True)
    # 2) timbre, saturation, reverb via sox
    tmp2 = src.replace(".wav", "_s.wav")
    subprocess.run(["sox", tmp1, tmp2, "rate", "48000", "gain", "-4"] +
                   cfg["sox"].split() +
                   ["pad", "0.02", "0.06"], check=True)
    # 3) normalisation douce (-16 LUFS, crête -1,5 dB) puis mp3
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp2,
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=9",
                    "-codec:a", "libmp3lame", "-b:a", "160k", "-ar", "44100", dst_mp3], check=True)
    for f in (tmp1, tmp2):
        try: os.remove(f)
        except OSError: pass
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", dst_mp3], capture_output=True, text=True)
    return float(d.stdout.strip() or 0)

def main():
    lines = json.load(open(os.path.join(ROOT, "lines.json")))
    only = sys.argv[1:] or None
    manifest = {}
    for L in lines:
        if only and L["id"] not in only:
            continue
        cfg = CAST[L["who"]]
        raw = os.path.join(RAW, L["id"] + ".wav")
        mp3 = os.path.join(OUT, L["id"] + ".mp3")
        synth(L["text"], cfg, raw)
        dur = process(raw, mp3, cfg)
        manifest[L["id"]] = dict(who=L["who"], file="voix-off/" + L["id"] + ".mp3",
                                 dur=round(dur, 3), text=L["text"])
        print(f"{L['id']:<10} {L['who']:<6} {dur:5.2f}s  {L['text'][:52]}")
    if not only:
        json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"),
                  ensure_ascii=False, indent=1)
        print(f"\n{len(manifest)} répliques -> {OUT}")

if __name__ == "__main__":
    main()
