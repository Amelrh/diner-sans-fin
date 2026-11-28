#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_audio_n2.py — fabrique les assets audio du niveau 2 « Le Gros Gâteau ».

Aucune dépendance : uniquement la bibliothèque standard (wave, math, random).
Sortie : musique/gateau.wav  +  sfx/*.wav

Pourquoi du WAV et pas du MP3 : le projet n'embarque pas ffmpeg, et Howler lit
le WAV nativement. Le niveau 2 charge ses pistes via audio-n2.js (pas via
script.js/song(), qui ne connaît que .mp3/.ogg).

    python3 outils-voix/gen_audio_n2.py
"""
import math, random, struct, wave, os

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
random.seed(20240517)

# ---------------------------------------------------------------- utilitaires
def env(i, n, a=0.01, d=0.2, s=0.6, r=0.3):
    """ADSR normalisé sur n échantillons."""
    t = i / SR
    A, D, R = a, d, r
    if t < A:
        return t / A
    if t < A + D:
        return 1 - (1 - s) * (t - A) / D
    return s * max(0.0, 1 - (t - A - D) / max(0.001, R))

def partials(f, t, kind="box"):
    """Timbre : 'box' = boîte à musique, 'bass', 'pad', 'bell'."""
    if kind == "box":
        return (math.sin(2*math.pi*f*t) * 1.0
                + math.sin(2*math.pi*f*2*t) * 0.30
                + math.sin(2*math.pi*f*3.01*t) * 0.16
                + math.sin(2*math.pi*f*4.98*t) * 0.07)
    if kind == "bell":
        return (math.sin(2*math.pi*f*t) * 1.0
                + math.sin(2*math.pi*f*2.76*t) * 0.35
                + math.sin(2*math.pi*f*5.4*t) * 0.12)
    if kind == "bass":
        return math.sin(2*math.pi*f*t) + 0.18*math.sin(2*math.pi*f*2*t)
    if kind == "pad":
        return (math.sin(2*math.pi*f*t) + 0.5*math.sin(2*math.pi*f*1.003*t)
                + 0.22*math.sin(2*math.pi*f*0.997*t))
    return math.sin(2*math.pi*f*t)

def write_wav(path, buf, sr=SR):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = max(1e-9, max(abs(x) for x in buf))
    g = 0.89 / peak
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b"".join(
            struct.pack("<h", int(max(-1, min(1, x * g)) * 32767)) for x in buf))
    print("  %-34s %5.2f s" % (os.path.relpath(path, ROOT), len(buf)/sr))

def note_hz(name):
    """'F4' -> fréquence. Supporte les bémols avec 'b'."""
    names = {"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}
    n = names[name[0]]
    i = 1
    while i < len(name) and name[i] in "b#":
        n += -1 if name[i] == "b" else 1
        i += 1
    octv = int(name[i:])
    return 440.0 * 2 ** ((n + 12*(octv+1) - 69) / 12.0)

# ---------------------------------------------------------------- musique
def musique():
    """Valse boîte à musique, 8 mesures x 3 temps, jouée 2 fois (~26 s)."""
    bpm = 108.0
    beat = 60.0 / bpm
    bars = [
        ("F3",  ["A4","C5","F5","C5"], "F4"),
        ("D3",  ["A4","D5","F5","D5"], "D4"),
        ("Bb2", ["Bb4","D5","F5","D5"], "Bb3"),
        ("C3",  ["G4","C5","E5","C5"], "C4"),
        ("F3",  ["A4","C5","F5","A5"], "F4"),
        ("D3",  ["A4","D5","F5","A5"], "D4"),
        ("G2",  ["Bb4","D5","G5","D5"], "G3"),
        ("C3",  ["G4","C5","E5","G5"], "C4"),
    ]
    total = int(SR * beat * 3 * len(bars) * 2) + SR
    buf = [0.0] * total

    def add(start, dur, f, amp, kind, a=0.004, d=0.18, s=0.25, r=0.35):
        i0 = int(start * SR)
        n = int(dur * SR)
        for i in range(n):
            if i0 + i >= total:
                break
            buf[i0 + i] += amp * partials(f, i / SR, kind) * env(i, n, a, d, s, r)

    for rep in range(2):
        for b, (bass, arp, pad) in enumerate(bars):
            t0 = (rep * len(bars) + b) * 3 * beat
            # basse sur le temps 1
            add(t0, beat * 1.4, note_hz(bass), 0.22, "bass", 0.01, 0.25, 0.3, 0.5)
            # nappe discrète (tenue sur la mesure)
            add(t0, beat * 3.0, note_hz(pad), 0.055, "pad", 0.25, 0.4, 0.7, 1.2)
            # arpège boîte à musique : 4 notes sur 3 temps (valses)
            for k, nt in enumerate(arp):
                add(t0 + k * beat * 0.75, beat * 1.1, note_hz(nt),
                    0.15 if k == 0 else 0.11, "box", 0.003, 0.22, 0.12, 0.5)
            # petite clochette sur le temps 3, une mesure sur deux
            if b % 2 == 1:
                add(t0 + beat * 2, beat * 1.2, note_hz(arp[0]) * 2, 0.05, "bell", 0.002, 0.5, 0.05, 0.8)

    # réverbération douce (deux échos décroissants) + léger fondu de bouclage
    out = list(buf)
    for delay, gain in ((0.11, 0.22), (0.23, 0.12), (0.37, 0.06)):
        d = int(delay * SR)
        for i in range(d, total):
            out[i] += buf[i - d] * gain
    # fondu entrée/sortie de 0,35 s pour une boucle propre
    f = int(0.35 * SR)
    for i in range(f):
        out[i] *= i / f
        out[total - 1 - i] *= i / f
    write_wav(os.path.join(ROOT, "musique", "gateau.wav"), out)

# ---------------------------------------------------------------- bruitages
def grince():
    """Le gâteau qui craque sous le poids (0,8 s)."""
    n = int(0.8 * SR); buf = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        f = 190 - 70 * (t / 0.8)
        ph += 2 * math.pi * f / SR
        creak = math.sin(ph) * 0.5 + math.sin(ph * 2.02) * 0.2
        grit = (random.random() * 2 - 1) * 0.10 * (0.5 + 0.5 * math.sin(2*math.pi*17*t))
        buf.append((creak + grit) * math.sin(math.pi * min(1, t / 0.8)) ** 0.6)
    write_wav(os.path.join(ROOT, "sfx", "gateau-grince.wav"), buf)

def chute():
    """Chute + splat + miettes (1,5 s)."""
    n = int(1.5 * SR); buf = []
    for i in range(n):
        t = i / SR
        s = 0.0
        # impact grave
        s += math.sin(2*math.pi*(70 - 30*t) * t) * math.exp(-t*4.2) * 0.85
        # splat de crème
        s += (random.random()*2-1) * math.exp(-((t-0.06)**2)/0.0025) * 0.55
        s += (random.random()*2-1) * math.exp(-t*3.0) * 0.16
        # miettes qui retombent
        if 0.18 < t < 1.2 and random.random() < 0.004:
            s += (random.random()*2-1) * 0.5
        buf.append(s)
    write_wav(os.path.join(ROOT, "sfx", "gateau-chute.wav"), buf)

def pas():
    """Pas lourd de porteur (0,3 s)."""
    n = int(0.3 * SR); buf = []
    for i in range(n):
        t = i / SR
        buf.append(math.sin(2*math.pi*62*t) * math.exp(-t*16) * 0.8
                   + (random.random()*2-1) * math.exp(-t*40) * 0.2)
    write_wav(os.path.join(ROOT, "sfx", "gateau-pas.wav"), buf)

def confetti():
    """Pluie de paillettes (1,4 s)."""
    n = int(1.4 * SR); buf = [0.0]*n
    for k in range(26):
        f = 1400 + random.random() * 2600
        t0 = random.random() * 0.75
        i0 = int(t0 * SR)
        for i in range(int(0.28 * SR)):
            if i0 + i >= n: break
            t = i / SR
            buf[i0+i] += 0.10 * math.sin(2*math.pi*f*t) * math.exp(-t*9)
    write_wav(os.path.join(ROOT, "sfx", "confetti.wav"), buf)

def dore():
    """Accord de cloche pour la fin dorée (2,6 s)."""
    n = int(2.6 * SR); buf = [0.0]*n
    for k, nt in enumerate(["F4","A4","C5","F5","A5"]):
        f = note_hz(nt); t0 = k * 0.09; i0 = int(t0*SR)
        for i in range(int(2.2*SR)):
            if i0+i >= n: break
            t = i / SR
            buf[i0+i] += 0.16 * partials(f, t, "bell") * math.exp(-t*1.6)
    write_wav(os.path.join(ROOT, "sfx", "victoire-doree.wav"), buf)

def bougie():
    """Souffle sur les bougies (0,9 s)."""
    n = int(0.9 * SR); buf = []
    lp = 0.0
    for i in range(n):
        t = i / SR
        x = (random.random()*2-1)
        lp = lp * 0.90 + x * 0.10          # filtre passe-bas artisanal
        buf.append(lp * math.sin(math.pi * min(1, t/0.9)) * 0.9)
    write_wav(os.path.join(ROOT, "sfx", "bougie.wav"), buf)

def clic():
    n = int(0.09 * SR); buf = []
    for i in range(n):
        t = i / SR
        buf.append(math.sin(2*math.pi*880*t) * math.exp(-t*40) * 0.5)
    write_wav(os.path.join(ROOT, "sfx", "clic.wav"), buf)

if __name__ == "__main__":
    print("Génération des assets audio du niveau 2 :")
    musique(); grince(); chute(); pas(); confetti(); dore(); bougie(); clic()
    print("Terminé.")
