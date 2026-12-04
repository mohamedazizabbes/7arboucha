"""
Draws a synthetic paper record (fictional patient) as a phone photo, to test the OCR and
to upload in the demo. No real record is used.

Run: python ocr/make_sample.py   ->  ocr/samples/fiche_fatma_synthetic.jpg
"""
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parent / "samples" / "fiche_fatma_synthetic.jpg"
FONTS = Path("C:/Windows/Fonts")
W, H = 1200, 1400


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    for n in (name, "arial.ttf"):
        try:
            return ImageFont.truetype(str(FONTS / n), size)
        except OSError:
            continue
    return ImageFont.load_default(size)


TYPED, BOLD, HAND, SMALL = font("georgia.ttf", 30), font("georgiab.ttf", 40), font("segoepr.ttf", 34), font("georgia.ttf", 22)
INK = (29, 59, 138)

# (heading, value, handwritten, x, y, line width)
ROWS = [
    ("Nom et prénom", "BEN SALAH Fatma", False, 80, 240, 1040),
    ("Date de naissance", "14/03/1958", False, 80, 320, 480),
    ("Groupe sanguin", "A+", False, 620, 320, 500),
    ("Allergies", "Pénicilline", True, 80, 400, 1040),
    ("Diagnostic", "Diabète type 2 (2014), sous insuline", False, 80, 520, 1040),
    ("Antécédents", "HTA", False, 80, 600, 180),
    ("Antécédents", "PPR (2026)", True, 300, 600, 820),
    ("Traitement", "Metformine 1000 mg matin et soir", False, 80, 720, 1040),
    ("Traitement", "Lantus 18 UI à 21h", True, 80, 800, 1040),
    ("Traitement", "Prednisone 20→15→10→5 mg / sem.", True, 80, 880, 1040),
    ("Objectifs glycémiques", "À jeun 90-150 ; post-prandial < 180 mg/dL", False, 80, 1000, 1040),
    ("Conduite si hypo (< 70)", "3 morceaux de sucre ou ½ verre de jus, recontrôle 15 min", False, 80, 1080, 1040),
    ("Prochain RDV", "Vendredi 11/12/2026", True, 80, 1200, 480),
    ("Médecin traitant", "Dr Trabelsi", False, 620, 1200, 500),
]


def main() -> None:
    random.seed(7)
    page = Image.new("RGB", (W, H), (251, 250, 246))
    d = ImageDraw.Draw(page)
    d.text((80, 80), "FICHE DE SUIVI DIABÉTIQUE", font=BOLD, fill=(40, 40, 40))
    d.text((80, 135), "Cabinet Dr Trabelsi, Tunis. Page 1", font=SMALL, fill=(100, 100, 100))
    d.line((80, 180, 1120, 180), fill=(150, 150, 150), width=2)
    for head, value, hand, x, y, width in ROWS:
        d.text((x, y), head, font=SMALL, fill=(120, 120, 120))
        d.text((x + 4, y + 28 + random.randint(-3, 3)), value, font=HAND if hand else TYPED, fill=INK if hand else (30, 30, 30))
        d.line((x, y + 76, x + width, y + 76), fill=(215, 215, 215), width=1)
    d.text((760, 1300), "Dr Trabelsi", font=HAND, fill=INK)
    # a phone photo: slight tilt, soft focus, darker table around the page
    photo = Image.new("RGB", (W + 160, H + 160), (92, 84, 74))
    photo.paste(page.rotate(1.4, expand=False, fillcolor=(92, 84, 74), resample=Image.BICUBIC), (80, 80))
    photo = photo.filter(ImageFilter.GaussianBlur(0.6))
    OUT.parent.mkdir(exist_ok=True)
    photo.save(OUT, "JPEG", quality=85)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
