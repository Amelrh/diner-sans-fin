"""Casting partagé — réglages doux, sans saturation."""

CAST = {
    "Sami": dict(
        model="fr_FR-tom-medium", speaker=None, length=1.04, noise=0.55, noisew=0.7,
        pitch=5.0, tempo=1.0,
        sox="highpass 90 bass +1 treble +1.5 compand 0.02,0.14 -60,-45,-18 -2 -80 0.14",
        label="jeune garçon, clair, énergique"),
    "Sara": dict(
        model="fr_FR-upmc-medium", speaker="jessica", length=1.10, noise=0.45, noisew=0.6,
        pitch=0.8, tempo=1.0,
        sox="highpass 100 bass +0.5 treble +1 compand 0.02,0.12 -60,-45,-18 -2 -80 0.12",
        label="jeune fille, douce, précise"),
    "Karim": dict(
        model="fr_FR-tom-medium", speaker=None, length=1.07, noise=0.6, noisew=0.8,
        pitch=-2.6, tempo=1.0,
        sox="highpass 70 bass +2 treble +0.5 compand 0.03,0.18 -55,-40,-16 -2 -75 0.16",
        label="garçon gourmand, grave, chaleureux"),
    "Mamie": dict(
        model="fr_FR-siwis-medium", speaker=None, length=1.24, noise=0.5, noisew=0.65,
        pitch=-1.6, tempo=0.99,
        sox="highpass 85 bass +1 treble -0.5 reverb 14 40 70 compand 0.03,0.18 -58,-42,-16 -2 -78 0.16",
        label="grand-mère conteuse, feutrée"),
    "N": dict(
        model="fr_FR-upmc-medium", speaker="pierre", length=1.20, noise=0.45, noisew=0.6,
        pitch=1.2, tempo=0.99,
        sox="highpass 80 bass +0.8 treble +0.5 reverb 20 45 80 compand 0.03,0.18 -58,-42,-16 -2 -78 0.16",
        label="narrateur, chaleureux, conte"),
}
