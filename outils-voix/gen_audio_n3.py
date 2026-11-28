#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_audio_n3.py — fabrique les assets audio du niveau 3 « Les bocaux de Mamie ».

Aucune dépendance : bibliothèque standard seulement (wave, math, random).
Sortie : musique/cuisine.wav + sfx/page.wav, sfx/jeton.wav, sfx/magie.wav,
         sfx/tic.wav, sfx/carnet-tombe.wav, sfx/bocal-endormi.wav

    python3 outils-voix/gen_audio_n3.py
"""
import math, random, struct, wave, os

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
random.seed(31052024)


def write_wav(path, buf, sr=SR, gain=0.89):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = max(1e-9, max(abs(x) for x in buf))
    g = gain / peak
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(b"".join(
            struct.pack("<h", int(max(-1, min(1, x * g)) * 32767)) for x in buf))
    print("  %-32s %5.2f s" % (os.path.relpath(path, ROOT), len(buf) / sr))


def note_hz(name):
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    n = names[name[0]]
    i = 1
    while i < len(name) and name[i] in "b#":
        n += -1 if name[i] == "b" else 1
        i += 1
    return 440.0 * 2 ** ((n + 12 * (int(name[i:]) + 1) - 69) / 12.0)


# ------------------------------------------------------------------ musique
def cuisine():
    """Ambiance de cuisine : nappe chaude, boîte à musique lointaine, tic-tac,
    crépitement de cheminée. Boucle propre de ~24 s."""
    bpm = 76.0
    beat = 60.0 / bpm
    bars = [("F3", ["A4", "C5", "F5"]), ("D3", ["A4", "D5", "F5"]),
            ("Bb2", ["Bb4", "D5", "F5"]), ("C3", ["G4", "C5", "E5"]),
            ("F3", ["A4", "C5", "A5"]), ("G2", ["Bb4", "D5", "G5"]),
            ("Bb2", ["Bb4", "F5", "D5"]), ("C3", ["G4", "C5", "E5"])]
    total = int(SR * beat * 4 * len(bars)) + SR
    buf = [0.0] * total

    def add(start, dur, f, amp, kind="pad", a=0.02, d=0.3, s=0.5, r=0.6):
        i0 = int(start * SR)
        n = int(dur * SR)
        for i in range(n):
            if i0 + i >= total:
                break
            t = i / SR
            if kind == "pad":
                v = (math.sin(2 * math.pi * f * t) + 0.45 * math.sin(2 * math.pi * f * 1.004 * t)
                     + 0.2 * math.sin(2 * math.pi * f * 0.996 * t))
            elif kind == "box":
                v = (math.sin(2 * math.pi * f * t) + 0.3 * math.sin(2 * math.pi * f * 2 * t)
                     + 0.14 * math.sin(2 * math.pi * f * 3.01 * t))
            else:
                v = math.sin(2 * math.pi * f * t)
            A, Dd, R = a, d, r
            if t < A:
                e = t / A
            elif t < A + Dd:
                e = 1 - (1 - s) * (t - A) / Dd
            else:
                e = s * max(0.0, 1 - (t - A - Dd) / max(0.001, R))
            buf[i0 + i] += amp * v * e

    for b, (bass, arp) in enumerate(bars):
        t0 = b * 4 * beat
        add(t0, beat * 4.2, note_hz(bass), 0.16, "bass", 0.05, 0.4, 0.55, 1.0)
        add(t0, beat * 4.0, note_hz(arp[0]) * 0.5, 0.05, "pad", 0.4, 0.5, 0.7, 1.4)
        for k, nt in enumerate(arp):
            add(t0 + k * beat * 1.33, beat * 1.2, note_hz(nt), 0.075 if k else 0.1, "box",
                0.004, 0.35, 0.12, 0.9)

    # tic-tac de l'horloge (une fois par temps)
    for i in range(int(total / (beat * 1.0))):
        t0 = i * beat
        i0 = int(t0 * SR)
        f = 2100 if i % 2 == 0 else 1650
        for j in range(int(0.05 * SR)):
            if i0 + j >= total:
                break
            t = j / SR
            buf[i0 + j] += 0.035 * math.sin(2 * math.pi * f * t) * math.exp(-t * 90)

    # crépitement de cheminée
    for _ in range(int(total / SR * 7)):
        t0 = random.random() * (total / SR - 0.2)
        i0 = int(t0 * SR)
        amp = 0.02 + random.random() * 0.05
        for j in range(int(0.03 * SR)):
            if i0 + j >= total:
                break
            buf[i0 + j] += amp * (random.random() * 2 - 1) * math.exp(-j / (0.006 * SR))

    # réverbération douce + fondu de bouclage
    out = list(buf)
    for delay, gain in ((0.13, 0.2), (0.27, 0.11), (0.41, 0.05)):
        d = int(delay * SR)
        for i in range(d, total):
            out[i] += buf[i - d] * gain
    f = int(0.4 * SR)
    for i in range(f):
        out[i] *= i / f
        out[total - 1 - i] *= i / f
    write_wav(os.path.join(ROOT, "musique", "cuisine.wav"), out, gain=0.72)


# ------------------------------------------------------------------ bruitages
def page():
    """Page de carnet qui tourne (0,55 s)."""
    n = int(0.55 * SR)
    buf, lp = [], 0.0
    for i in range(n):
        t = i / SR
        x = random.random() * 2 - 1
        lp = lp * 0.86 + x * 0.14
        env = math.sin(math.pi * min(1, t / 0.55)) ** 1.4
        buf.append((lp * 0.7 + x * 0.25) * env)
    write_wav(os.path.join(ROOT, "sfx", "page.wav"), buf)


def jeton():
    """Jeton de bois posé sur le comptoir (0,22 s)."""
    n = int(0.22 * SR)
    buf = []
    for i in range(n):
        t = i / SR
        s = math.sin(2 * math.pi * 1150 * t) * math.exp(-t * 46) * 0.5
        s += math.sin(2 * math.pi * 780 * t) * math.exp(-t * 30) * 0.35
        s += (random.random() * 2 - 1) * math.exp(-t * 120) * 0.2
        buf.append(s)
    write_wav(os.path.join(ROOT, "sfx", "jeton.wav"), buf)


def magie():
    """Petite étincelle magique (0,9 s)."""
    n = int(0.9 * SR)
    buf = [0.0] * n
    for k, nt in enumerate(["F5", "A5", "C6", "F6"]):
        f = note_hz(nt)
        i0 = int(k * 0.06 * SR)
        for i in range(int(0.7 * SR)):
            if i0 + i >= n:
                break
            t = i / SR
            buf[i0 + i] += 0.13 * math.sin(2 * math.pi * f * t) * math.exp(-t * 4.5)
    write_wav(os.path.join(ROOT, "sfx", "magie.wav"), buf)


def tic():
    """Un tic de l'horloge (0,12 s)."""
    n = int(0.12 * SR)
    buf = []
    for i in range(n):
        t = i / SR
        buf.append(math.sin(2 * math.pi * 2050 * t) * math.exp(-t * 80) * 0.6)
    write_wav(os.path.join(ROOT, "sfx", "tic.wav"), buf)


def carnet_tombe():
    """Le carnet glisse et tombe (0,8 s)."""
    n = int(0.8 * SR)
    buf = []
    for i in range(n):
        t = i / SR
        s = (random.random() * 2 - 1) * math.exp(-((t - 0.5) ** 2) / 0.002) * 0.5
        s += math.sin(2 * math.pi * (140 - 60 * t) * t) * math.exp(-((t - 0.5) ** 2) / 0.004) * 0.55
        s += (random.random() * 2 - 1) * math.exp(-t * 3) * 0.06
        buf.append(s)
    write_wav(os.path.join(ROOT, "sfx", "carnet-tombe.wav"), buf)


def bocal_endormi():
    """Un bocal qui s'endort : souffle descendant + petit ronflement (1,1 s)."""
    n = int(1.1 * SR)
    buf, lp = [], 0.0
    for i in range(n):
        t = i / SR
        x = random.random() * 2 - 1
        lp = lp * 0.93 + x * 0.07
        env = math.sin(math.pi * min(1, t / 1.1)) ** 1.2
        s = lp * 0.5 * env
        s += math.sin(2 * math.pi * (150 - 40 * t) * t) * 0.12 * env
        buf.append(s)
    write_wav(os.path.join(ROOT, "sfx", "bocal-endormi.wav"), buf)


if __name__ == "__main__":
    print("Génération des assets audio du niveau 3 :")
    cuisine()
    page()
    jeton()
    magie()
    tic()
    carnet_tombe()
    bocal_endormi()
    print("Terminé.")
