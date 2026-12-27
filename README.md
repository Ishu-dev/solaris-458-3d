# SOLARIS 458: Interactive 3D Scroll Showroom

Built for item 40 from `MASTER_TODO.md` (`DbqIexFJBMr`, `DbLSbjkJFPr`, `Db_baJCupZh`):
- `DbqIexFJBMr` / `DbLSbjkJFPr` (`@sandylabs.ai`): Photorealistic scroll-choreographed 3D sports car showroom with studio lighting, wheel close-up, chassis reveal, and paint finishes.
- `Db_baJCupZh` (`@textura.eu`): "Motion instead of chrome" pointer-reactive 3D particle airflow field.

## What it is

A 5-chapter scroll-driven 3D showroom featuring the high-poly Draco-compressed **Ferrari 458 Italia** `.glb` model (MIT-licensed from `mrdoob/three.js`) lit by a real-time PMREM `RoomEnvironment` studio reflection rig, paired with spinning forged wheels, an exploded bodywork view, an optical glass X-ray mode, 3,600 wind-tunnel slipstream particles, and 5 metallic clearcoat finishes (*Giallo Modena*, *Rosso Corsa*, *Bianco Avus*, *Nero Daytona*, *Verde British*).

## How it was made

- **3D model & studio lighting:** `assets/ferrari.glb` (1.6 MB Draco-compressed) decoded locally via `DRACOLoader` + `vendor/draco/draco_decoder.wasm`, lit with `PMREMGenerator` + `RoomEnvironment`, ACES Filmic tone mapping, overhead softbox lightbars, and a soft radial tire contact shadow.
- **Interactive choreography (`src/main.js`):** Smoothly interpolates camera rails, wheel rotation, bodywork exploded lift, X-ray shell opacity, underfloor battery glow, and 3,600 airflow streamlines on scroll, plus a **Free 360° orbit** mode.

## How to run it

```bash
python3 -m http.server 8040 --directory /Users/ishu_mac/Documents/Antigravity_Lab/40-3d-scroll-website
```

Then open `http://127.0.0.1:8040` in your browser.
