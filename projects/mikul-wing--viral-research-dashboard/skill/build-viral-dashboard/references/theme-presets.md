# Theme presets

Each preset is a complete `:root { ... }` block. To apply one, replace the
existing `:root { ... }` block at the top of `app/globals.css` with the chosen
block below. Nothing else in the stylesheet changes — every rule reads these
tokens.

The token names are fixed (the components depend on them): `--bg`, `--bg-elev`,
`--bg-elev-2`, `--border`, `--text`, `--text-dim`, `--text-faint`, `--accent`,
`--accent-2`, `--accent-glow`, `--good`, `--radius`, `--maxw`.

Show the user these presets by name when offering one.

---

## 1. Midnight (dark + warm neon) — the default

Moody dark UI with a warm coral accent and violet secondary. Good for nightlife,
music, entertainment, gaming.

```css
:root {
  --bg: #0c0a0f;
  --bg-elev: #141118;
  --bg-elev-2: #1c1822;
  --border: #2a2433;
  --text: #ece8f1;
  --text-dim: #a79fb5;
  --text-faint: #6f6780;
  --accent: #ff6b6b;
  --accent-2: #c084fc;
  --accent-glow: rgba(255, 107, 107, 0.14);
  --good: #5eead4;
  --radius: 14px;
  --maxw: 1040px;
}
```

## 2. Daylight (clean light)

Bright, neutral, editorial-adjacent. Good for beauty, wellness, retail, B2B.

```css
:root {
  --bg: #fbfbfd;
  --bg-elev: #ffffff;
  --bg-elev-2: #f2f2f6;
  --border: #e3e3ea;
  --text: #16151a;
  --text-dim: #55535e;
  --text-faint: #8e8c99;
  --accent: #4f46e5;
  --accent-2: #0ea5e9;
  --accent-glow: rgba(79, 70, 229, 0.12);
  --good: #0f9d8f;
  --radius: 14px;
  --maxw: 1040px;
}
```

## 3. Press (editorial / serif)

High-contrast, print-like. Pair with a serif display via `--font` (see below).
Good for culture, media, long-form brands.

```css
:root {
  --bg: #faf7f2;
  --bg-elev: #ffffff;
  --bg-elev-2: #f3efe6;
  --border: #e4ddd0;
  --text: #1a1712;
  --text-dim: #5c564c;
  --text-faint: #938c7e;
  --accent: #b4381f;
  --accent-2: #1f6f5c;
  --accent-glow: rgba(180, 56, 31, 0.10);
  --good: #1f6f5c;
  --radius: 6px;
  --maxw: 1000px;
}
```

> For the serif feel, also set the body `font-family` in `globals.css` to e.g.
> `Georgia, "Iowan Old Style", "Times New Roman", serif;`.

## 4. Terminal (mono / hacker)

Near-black with a green monospace accent. Good for dev tools, crypto, data.

```css
:root {
  --bg: #0a0e0a;
  --bg-elev: #0f150f;
  --bg-elev-2: #141b14;
  --border: #223022;
  --text: #d7f5d7;
  --text-dim: #8fb98f;
  --text-faint: #5c7a5c;
  --accent: #39ff7a;
  --accent-2: #7cf5ff;
  --accent-glow: rgba(57, 255, 122, 0.12);
  --good: #7cf5ff;
  --radius: 4px;
  --maxw: 1040px;
}
```

> For the mono feel, set the body `font-family` to
> `ui-monospace, "SF Mono", "JetBrains Mono", Menlo, monospace;`.

## 5. Twinkle (navy + warm sand)

Soft deep-navy UI with a warm sand accent and muted slate secondary — calmer and
more "app-like" than Midnight's neon. Good for music, media, premium/editorial
brands that want dark without the glare.

```css
:root {
  --bg: #1a2130;
  --bg-elev: #212a3b;
  --bg-elev-2: #2a3446;
  --border: #3a4559;
  --text: #eceff5;
  --text-dim: #aab4c5;
  --text-faint: #8691a5;
  --accent: #e3b587;
  --accent-2: #8a98b0;
  --accent-glow: rgba(227, 181, 135, 0.15);
  --good: #87bbb0;
  --radius: 14px;
  --maxw: 1040px;
}
```

---

## Changing the font

Font family isn't a token in the default stylesheet — it's set once on
`html, body` in `app/globals.css`. To change it, edit that `font-family` line.
Keep it a web-safe stack or load a Google Font via `app/layout.tsx` if the user
wants a specific typeface.
