#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_audio_n4.py — fabrique les bruitages et l'ambiance du niveau 4
« Le couloir étroit » sans dépendance externe (wave + math + random).

Sortie :
  sfx/verre-casse.wav     la casse des verres (💥)
  sfx/verre-clin.wav      les verres qui tremblent sur le plateau
  sfx/pas-rapide.wav      Karim qui fonce (🏃)
  sfx/ecouteurs.wav       les écouteurs magiques (🧩)
  sfx/tension.wav         la tension du couloir
  musique/couloir.wav     boucle d'ambiance chaude (24 s, bouclable)
"""
import math, random, struct, wave, os

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def write(path, samples):
    path = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = max(1e-6, max(abs(s) for s in samples))
    norm = 0.92 / peak if peak > 1 else 1.0
    with wave.open(path, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b''.join(
            struct.pack('<h', int(max(-1, min(1, s * norm)) * 32767)) for s in samples))
    print('  %-28s %5.1f s' % (path, len(samples) / SR))


def silence(dur):
    return [0.0] * int(SR * dur)


def mix(dst, src, at=0.0, gain=1.0):
    i0 = int(at * SR)
    for i, s in enumerate(src):
        j = i0 + i
        if 0 <= j < len(dst):
            dst[j] += s * gain
    return dst


def env(i, n, attack=0.004, decay=None):
    t = i / SR
    a = min(1.0, t / attack) if attack > 0 else 1.0
    d = math.exp(-t * (decay if decay else 6.0))
    return a * d


def noise(n):
    return [random.uniform(-1, 1) for _ in range(n)]


def lowpass(buf, alpha):
    out, y = [], 0.0
    for s in buf:
        y += alpha * (s - y)
        out.append(y)
    return out


def highpass(buf, alpha):
    out, y, px = [], 0.0, 0.0
    for s in buf:
        y = alpha * (y + s - px)
        px = s
        out.append(y)
    return out


# --------------------------------------------------------------- verre cassé
def verre_casse():
    dur = 1.7
    n = int(SR * dur)
    out = [0.0] * n
    # impact sourd
    for i in range(int(.22 * SR)):
        t = i / SR
        out[i] += math.sin(2 * math.pi * 120 * t) * math.exp(-t * 26) * .55
        out[i] += math.sin(2 * math.pi * 74 * t) * math.exp(-t * 18) * .4
    # éclats : rafales de bruit filtré haut perché
    for k in range(34):
        at = .015 + random.random() * .75
        ln = int(SR * (.02 + random.random() * .16))
        burst = noise(ln)
        burst = highpass(burst, .55)
        f = 1800 + random.random() * 4200
        for i in range(ln):
            t = i / SR
            burst[i] = burst[i] * math.exp(-t * (16 + random.random() * 22)) * .55
            burst[i] += math.sin(2 * math.pi * f * t) * math.exp(-t * 30) * .12
        mix(out, burst, at, .55 + random.random() * .4)
    # tintements cristallins
    for f, at, g in [(2637, .03, .30), (3136, .09, .24), (3520, .16, .20),
                     (2093, .24, .18), (4186, .33, .14), (2794, .47, .12)]:
        ln = int(SR * .9)
        tone = [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * 5.5) for i in range(ln)]
        mix(out, tone, at, g)
    # traînée de verre au sol
    tail = lowpass(highpass(noise(int(SR * .5)), .3), .25)
    for i in range(len(tail)):
        tail[i] *= math.exp(-i / SR * 5) * .25
    mix(out, tail, .55)
    return out


# ------------------------------------------------------------- verre qui cline
def verre_clin():
    out = silence(.55)
    for f, at, g in [(2350, 0, .5), (3170, .012, .32), (4100, .02, .18)]:
        ln = int(SR * .45)
        tone = [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * 9) for i in range(ln)]
        mix(out, tone, at, g)
    return out


# ------------------------------------------------------------- pas qui foncent
def pas_rapide():
    out = silence(1.25)
    for k in range(5):
        at = k * .21 + (0.01 if k % 2 else 0)
        ln = int(SR * .18)
        thump = []
        for i in range(ln):
            t = i / SR
            thump.append(math.sin(2 * math.pi * (95 - 40 * t) * t) * math.exp(-t * 30) * .8)
        mix(out, thump, at, .55)
        tick = lowpass(highpass(noise(int(SR * .05)), .5), .6)
        for i in range(len(tick)):
            tick[i] *= math.exp(-i / SR * 70) * .35
        mix(out, tick, at, .5)
    # frottement du plateau
    sw = lowpass(noise(int(SR * 1.0)), .08)
    for i in range(len(sw)):
        sw[i] *= math.sin(math.pi * i / len(sw)) * .12
    mix(out, sw, .1)
    return out


# ---------------------------------------------------------------- écouteurs
def ecouteurs():
    dur = 1.5
    n = int(SR * dur)
    out = [0.0] * n
    # whoosh montant
    nz = noise(n)
    y = 0.0
    for i in range(n):
        t = i / SR
        alpha = .02 + .22 * min(1, t / .55)
        y += alpha * (nz[i] - y)
        out[i] += y * math.sin(math.pi * min(1, t / .8)) * .45
    # clic de l'arceau
    for at in (.10, .16):
        ln = int(SR * .07)
        for i in range(ln):
            t = i / SR
            out[int(at * SR) + i] += math.sin(2 * math.pi * 1500 * t) * math.exp(-t * 60) * .5
    # note étouffée (on n'entend plus rien)
    for f, g in [(220, .35), (330, .2), (440, .12)]:
        ln = int(SR * 1.1)
        for i in range(ln):
            t = i / SR
            out[int(.25 * SR) + i] += math.sin(2 * math.pi * f * t) * math.exp(-t * 2.2) * g
    return out


# ------------------------------------------------------------------- tension
def tension():
    dur = 1.6
    n = int(SR * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        f = 55 + 18 * (t / dur)
        e = min(1, t / .25) * math.exp(-max(0, t - .5) * 2.4)
        out[i] += (math.sin(2 * math.pi * f * t) * .5 +
                   math.sin(2 * math.pi * f * 2 * t) * .18 +
                   math.sin(2 * math.pi * f * 3.01 * t) * .08) * e
    return out


# ------------------------------------------------------- musique du couloir
def couloir():
    """24 s bouclables : nappe chaude, basse douce, petites notes de piano."""
    dur = 24.0
    n = int(SR * dur)
    out = [0.0] * n
    # nappe : accord de ré mineur chaleureux (D2, A2, D3, F3, A3)
    pad = [(73.42, .16), (110.0, .13), (146.83, .10), (174.61, .07), (220.0, .05)]
    for f, g in pad:
        for i in range(n):
            t = i / SR
            lfo = .72 + .28 * math.sin(2 * math.pi * t / dur * 2 + f)
            out[i] += (math.sin(2 * math.pi * f * t) * .6 +
                       math.sin(2 * math.pi * f * 1.003 * t) * .4) * g * lfo
    # basse pulsée toutes les 2 s
    for k in range(12):
        at = k * 2.0
        ln = int(SR * 1.7)
        for i in range(ln):
            t = i / SR
            out[int(at * SR) + i] += math.sin(2 * math.pi * 36.7 * t) * math.exp(-t * 1.9) * .18
    # notes de piano (gamme ré mineur) toutes les 1.5 s, motif qui boucle
    motif = [293.66, 349.23, 440.0, 392.0, 349.23, 293.66, 261.63, 293.66,
             349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 293.66, 261.63]
    for k, f in enumerate(motif):
        at = k * 1.5
        ln = min(int(SR * 2.2), n - int(at * SR))
        for i in range(ln):
            t = i / SR
            e = math.exp(-t * 2.0) * min(1, t / .01)
            out[int(at * SR) + i] += (math.sin(2 * math.pi * f * t) * .7 +
                                      math.sin(2 * math.pi * f * 2 * t) * .16 +
                                      math.sin(2 * math.pi * f * 3 * t) * .06) * e * .085
    # souffle de maison
    room = lowpass(noise(n), .012)
    for i in range(n):
        out[i] += room[i] * .05
    # fondu aux extrémités pour une boucle propre
    fade = int(SR * .35)
    for i in range(fade):
        out[i] *= i / fade
        out[-1 - i] *= i / fade
    return out


if __name__ == '__main__':
    random.seed(4)
    print('Niveau 4 — génération audio :')
    write('sfx/verre-casse.wav', verre_casse())
    write('sfx/verre-clin.wav', verre_clin())
    write('sfx/pas-rapide.wav', pas_rapide())
    write('sfx/ecouteurs.wav', ecouteurs())
    write('sfx/tension.wav', tension())
    write('musique/couloir.wav', couloir())
