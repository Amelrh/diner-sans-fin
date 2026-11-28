#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_audio_n5.py — fabrique les WAV du niveau 5 « L'Addition ».
Aucune dépendance externe : synthèse additive + bruit filtré en Python pur.
Sortie : musique/restaurant.wav, musique/fin.wav,
         sfx/applaudissements.wav, sfx/ding-victoire.wav, sfx/horloge-repart.wav
"""
import math, random, struct, wave, os

SR = 22050
random.seed(20251128)

def clamp(x, a=-1.0, b=1.0):
    return a if x < a else (b if x > b else x)

def env(t, a=0.01, d=0.3, s=0.0, r=0.2, dur=None):
    """ADSR simple, t et dur en secondes."""
    if t < 0: return 0.0
    if t < a: return t / a
    if t < a + d:
        k = (t - a) / max(d, 1e-6)
        return 1.0 + (s - 1.0) * k
    if dur is None or t < dur - r:
        return s
    if t < dur:
        return s * (1.0 - (t - (dur - r)) / max(r, 1e-6))
    return 0.0

def add(buf, i, v):
    if 0 <= i < len(buf):
        buf[i] += v

def tone(buf, f, t0, dur, amp=0.2, kind='sine', attack=0.01, decay=0.25,
         sustain=0.0, release=0.25, detune=0.0, vibrato=0.0):
    n0 = int(t0 * SR)
    n = int(dur * SR)
    for j in range(n):
        t = j / SR
        e = env(t, attack, decay, sustain, release, dur)
        if e <= 0: continue
        ph = 2 * math.pi * f * t
        if vibrato:
            ph += vibrato * math.sin(2 * math.pi * 5.2 * t)
        if kind == 'sine':
            s = math.sin(ph)
        elif kind == 'tri':
            s = 2 / math.pi * math.asin(math.sin(ph))
        elif kind == 'soft':          # sine + 2e harmonique (piano doux)
            s = math.sin(ph) + 0.32 * math.sin(2 * ph) + 0.12 * math.sin(3 * ph)
        elif kind == 'bell':
            s = (math.sin(ph) + 0.5 * math.sin(2.01 * ph) +
                 0.28 * math.sin(3.03 * ph) + 0.16 * math.sin(4.07 * ph))
        elif kind == 'pad':
            s = (math.sin(ph) + 0.45 * math.sin(ph * 1.004 + 0.6) +
                 0.25 * math.sin(ph * 0.997 + 1.2))
        else:
            s = math.sin(ph)
        if detune:
            s += 0.5 * math.sin(ph * (1 + detune))
        add(buf, n0 + j, amp * e * s)

def noise_buf(n):
    return [random.uniform(-1, 1) for _ in range(n)]

def lowpass(xs, a=0.15):
    y = 0.0
    out = []
    for x in xs:
        y += a * (x - y)
        out.append(y)
    return out

def bandpass(xs, lo=0.08, hi=0.35):
    # passe-bas moins passe-bas : grossier mais suffisant
    y1 = y2 = 0.0
    out = []
    for x in xs:
        y1 += hi * (x - y1)
        y2 += lo * (y1 - y2)
        out.append(y1 - y2)
    return out

def write(path, buf, gain=0.9):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = max(1e-9, max(abs(v) for v in buf))
    k = gain / peak
    with wave.open(path, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for v in buf:
            frames += struct.pack('<h', int(clamp(v * k) * 32767))
        w.writeframes(bytes(frames))
    print(f'{path}  {len(buf)/SR:.1f}s  peak={peak:.2f}')

# --------------------------------------------------------------- restaurant
def restaurant():
    dur = 24.0
    buf = [0.0] * int(dur * SR)
    # nappe chaude : Cmaj9, respiration lente
    pad = [130.81, 164.81, 196.00, 246.94, 329.63]
    for f in pad:
        for rep in range(3):
            tone(buf, f, rep * 8.0, 8.2, amp=0.035, kind='pad',
                 attack=2.2, decay=1.0, sustain=0.55, release=2.4,
                 detune=0.0018)
    # murmure de salle
    n = noise_buf(len(buf))
    n = lowpass(n, 0.012)
    n = bandpass(n, 0.02, 0.09)
    for i in range(len(buf)):
        t = i / SR
        m = 0.55 + 0.45 * math.sin(2 * math.pi * t / 12.0 + 1.3)
        buf[i] += 0.055 * n[i] * m
    # tintements de verres
    for t0 in (2.1, 6.4, 9.7, 13.2, 17.9, 21.3):
        f = random.choice([2093, 2349, 2637, 2794, 3136])
        tone(buf, f, t0, 0.9, amp=0.05, kind='bell', attack=0.002,
             decay=0.15, sustain=0.0, release=0.7)
        tone(buf, f * 1.5, t0 + 0.03, 0.5, amp=0.02, kind='sine',
             attack=0.002, decay=0.1, release=0.4)
    # piano lointain, gamme pentatonique
    penta = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]
    t = 1.0
    while t < dur - 2.0:
        f = random.choice(penta)
        tone(buf, f, t, 2.4, amp=0.045, kind='soft', attack=0.01,
             decay=0.5, sustain=0.0, release=1.8)
        t += random.choice([1.2, 1.6, 2.0, 2.4])
    # fondu de boucle
    for i in range(len(buf)):
        t = i / SR
        g = min(1.0, t / 1.2, (dur - t) / 1.2)
        buf[i] *= max(0.0, g)
    write('musique/restaurant.wav', buf, 0.82)

# --------------------------------------------------------------------- fin
def fin():
    dur = 34.0
    buf = [0.0] * int(dur * SR)
    # progression Am F C G, 4 s par accord, x2
    prog = [
        [220.00, 261.63, 329.63],   # Am
        [174.61, 220.00, 261.63],   # F
        [261.63, 329.63, 392.00],   # C
        [196.00, 246.94, 293.66],   # G
    ]
    for bar in range(8):
        ch = prog[bar % 4]
        t0 = bar * 4.0
        for f in ch:
            tone(buf, f / 2, t0, 4.3, amp=0.045, kind='pad',
                 attack=0.5, decay=0.8, sustain=0.5, release=1.4,
                 detune=0.0015)
        # arpège
        for k in range(8):
            f = ch[k % 3] * (2 if k % 4 == 3 else 1)
            tone(buf, f, t0 + k * 0.5, 1.5, amp=0.075, kind='soft',
                 attack=0.006, decay=0.35, sustain=0.0, release=1.1)
    # mélodie tendre (montée puis résolution)
    mel = [
        (0.0, 440.00, 2.0), (2.0, 523.25, 2.0), (4.0, 493.88, 2.0),
        (6.0, 440.00, 2.0), (8.0, 392.00, 2.0), (10.0, 440.00, 2.0),
        (12.0, 523.25, 2.0), (14.0, 587.33, 2.0), (16.0, 523.25, 2.0),
        (18.0, 493.88, 2.0), (20.0, 440.00, 2.0), (22.0, 392.00, 2.0),
        (24.0, 349.23, 2.0), (26.0, 392.00, 2.0), (28.0, 440.00, 3.0),
        (31.0, 523.25, 3.0),
    ]
    for t0, f, d in mel:
        tone(buf, f, t0, d, amp=0.085, kind='sine', attack=0.05,
             decay=0.6, sustain=0.25, release=1.2, vibrato=0.006)
        tone(buf, f * 2, t0, d, amp=0.02, kind='sine', attack=0.05,
             decay=0.5, sustain=0.1, release=1.0)
    # accord final C majeur lumineux
    for f in (261.63, 329.63, 392.00, 523.25):
        tone(buf, f, 31.0, 3.0, amp=0.05, kind='pad', attack=0.1,
             decay=0.8, sustain=0.5, release=2.0)
    # scintillements
    for t0 in (12.0, 16.0, 24.0, 28.0, 31.2):
        for k, f in enumerate((1046.5, 1318.5, 1568.0)):
            tone(buf, f, t0 + k * 0.09, 1.0, amp=0.022, kind='bell',
                 attack=0.002, decay=0.2, sustain=0.0, release=0.8)
    # léger souffle de salle
    n = lowpass(noise_buf(len(buf)), 0.01)
    for i in range(len(buf)):
        buf[i] += 0.012 * n[i]
    for i in range(len(buf)):
        t = i / SR
        g = min(1.0, t / 1.5, (dur - t) / 2.0)
        buf[i] *= max(0.0, g)
    write('musique/fin.wav', buf, 0.86)

# ------------------------------------------------------------ applaudissements
def applaudissements():
    dur = 4.2
    buf = [0.0] * int(dur * SR)
    # claps : bruit court filtré, désynchronisé
    for k in range(90):
        t0 = random.uniform(0.05, dur - 0.3)
        d = random.uniform(0.035, 0.09)
        n = noise_buf(int(d * SR))
        n = bandpass(n, 0.25, 0.75)
        a = random.uniform(0.08, 0.22) * (0.6 + 0.4 * math.sin(k))
        for j, x in enumerate(n):
            e = math.exp(-j / (len(n) * 0.35))
            add(buf, int(t0 * SR) + j, a * e * x)
    # nappe de foule
    n = bandpass(noise_buf(len(buf)), 0.03, 0.2)
    for i in range(len(buf)):
        t = i / SR
        e = min(1.0, t / 0.4) * min(1.0, (dur - t) / 0.8)
        buf[i] += 0.05 * n[i] * e
    write('sfx/applaudissements.wav', buf, 0.9)

# ------------------------------------------------------------- ding victoire
def ding():
    dur = 2.0
    buf = [0.0] * int(dur * SR)
    for k, f in enumerate((1046.50, 1318.51, 1567.98, 2093.00)):
        tone(buf, f, k * 0.055, 1.8, amp=0.16, kind='bell',
             attack=0.002, decay=0.35, sustain=0.0, release=1.4)
    tone(buf, 523.25, 0.0, 1.2, amp=0.08, kind='sine',
         attack=0.004, decay=0.3, release=0.9)
    write('sfx/ding-victoire.wav', buf, 0.88)

# ------------------------------------------------------------- horloge repart
def horloge():
    dur = 5.0
    buf = [0.0] * int(dur * SR)
    # tic-tac qui accélère
    t = 0.2
    gap = 0.62
    while t < 3.4:
        tone(buf, 1500 if int(t * 2) % 2 else 1100, t, 0.05, amp=0.14,
             kind='sine', attack=0.001, decay=0.02, release=0.03)
        tone(buf, 320, t, 0.06, amp=0.05, kind='tri',
             attack=0.001, decay=0.02, release=0.04)
        t += gap
        gap = max(0.11, gap * 0.9)
    # whoosh de temps qui repart
    n = bandpass(noise_buf(int(1.8 * SR)), 0.02, 0.3)
    for j, x in enumerate(n):
        e = math.sin(math.pi * j / len(n)) ** 2
        add(buf, int(3.0 * SR) + j, 0.09 * e * x)
    # carillon final
    for k, f in enumerate((523.25, 659.25, 783.99, 1046.50)):
        tone(buf, f, 3.55 + k * 0.06, 1.4, amp=0.13, kind='bell',
             attack=0.002, decay=0.3, sustain=0.0, release=1.0)
    write('sfx/horloge-repart.wav', buf, 0.88)

if __name__ == '__main__':
    os.chdir(os.path.join(os.path.dirname(__file__), '..'))
    restaurant()
    fin()
    applaudissements()
    ding()
    horloge()
