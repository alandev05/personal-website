# label, canvas style+weight, canvas family, size at desktop, Google Fonts family param, note
FONTS = [
  ("Fraunces", "italic 800", "Fraunces", 170, "Fraunces:ital,opsz,wght@1,9..144,600..900", "soft italic serif (current)"),
  ("Playfair Display", "900", '"Playfair Display"', 170, "Playfair+Display:wght@900", "high-contrast editorial serif"),
  ("Instrument Serif", "italic 400", '"Instrument Serif"', 200, "Instrument+Serif:ital@1", "thin, elegant italic"),
  ("DM Serif Display", "400", '"DM Serif Display"', 180, "DM+Serif+Display", "chunky display serif"),
  ("Gloock", "400", "Gloock", 180, "Gloock", "sharp, inky serif"),
  ("Cormorant", "italic 700", '"Cormorant Garamond"', 200, "Cormorant+Garamond:ital,wght@1,700", "calligraphic Garamond italic"),
  ("Shippori Mincho", "800", '"Shippori Mincho B1"', 170, "Shippori+Mincho+B1:wght@800", "Japanese mincho, fits the koi"),
  ("Yuji Syuku", "400", '"Yuji Syuku"', 170, "Yuji+Syuku", "brush-written, like a pond sign"),
  ("Bricolage", "800", '"Bricolage Grotesque"', 170, "Bricolage+Grotesque:wght@800", "quirky modern grotesque"),
  ("Syne", "800", "Syne", 170, "Syne:wght@800", "wide, arty sans"),
  ("Unbounded", "700", "Unbounded", 150, "Unbounded:wght@700", "round, techy display"),
  ("Pixelify Sans", "700", '"Pixelify Sans"', 170, "Pixelify+Sans:wght@700", "pixel font, matches the cells"),
  ("Silkscreen", "700", "Silkscreen", 150, "Silkscreen:wght@700", "tiny-pixel caps"),
  ("Major Mono", "400", '"Major Mono Display"', 150, "Major+Mono+Display", "geometric monospace"),
]
LINK = "https://fonts.googleapis.com/css2?" + "&amp;".join("family=" + f[4] for f in FONTS) + "&amp;family=Geist+Mono:wght@400;500;600&amp;display=swap"
def js_map():
    import json
    return json.dumps({f[0]: [f[1] + " ", " " + f[2], f[3]] for f in FONTS})
