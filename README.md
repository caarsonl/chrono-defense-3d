# CHRONO // DEFENSE 3D

A full **Three.js 3D** conversion of **CHRONO // DEFENSE** with upgraded 3D visuals, redesigned responsive Desktop & Mobile UI, procedural Web Audio SFX, and **zero feature loss** from the original Python/Pygame edition.

## Features
- **5 Game Modes**:
  - **CLASSIC** — Progress through eras with a branching timeline after the Medieval Age (**Tech Ascension**: Industrial → Modern → Cybernetic → Astral, or **Mystic Awakening**: Alchemical Steam → Occult Renaissance → Celestial Pantheon → Void Divinity).
  - **CHRONO_FLUX** — Random tower materialization along the road perimeter, equal-level merging up to Lv. 7, and 25% Prismatic Catalyst wildcards.
  - **MARATHON** — 7 full eras per run with random **Timeline Anomalies** and enemy mutations (**Splitter**, **Phaser**, **Volatile**, **Regen**).
  - **DOODLE** — 3D ruled notebook paper with hand-drawn black-and-white ink edges, stationery towers, and classroom desk hazards.
  - **VILLAGE** — 3D voxel Plains Village radial defense protecting the central house from 360° raids.
- **Full Combat & Progression Systems**:
  - Elemental reaction combos: **Cryo-Shatter**, **Caustic Armor Strip**, **EMP Shield Vaporization**, **Singularity Gravity Well**.
  - **Augment Drafts**, **Temporal Greed** (early wave +30% stacking bounty), **Chrono-Rewind**, **Overdrive**, per-era tactical super-abilities, and final-era **Dual/Tri-Core Fusion** with thermal heat management.
  - **Chrono-Database** encyclopedia covering all Eras, Towers, Enemies, Anomalies, and Reaction Combos.
- **3D Graphics & Procedural Audio**:
  - Real-time Three.js 3D battlefield with shadows, dynamic era lighting, toggleable UnrealBloomPass, rotating 3D turrets with recoil, animated Core Reactor, 3D beams, shockwaves, and particles.
  - Built-in Web Audio API synthesizer generating all 50+ sound effects procedurally with zero external audio assets.
- **Desktop & Mobile Compatible**:
  - **Desktop**: Click to place/select towers, Right-drag to orbit camera, Scroll to zoom, full keyboard hotkeys (`1-9`, `Space`, `F`, `R`, `E`, `A`, `Tab`, `U`, `T`, `M`, `S`, `I`, `Esc`).
  - **Mobile**: Tap to place/select, 1-finger drag to pan, 2-finger pinch to zoom, slide-up Build/Inspector drawer, and touch-friendly bottom dock.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
