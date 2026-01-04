# Igloo Inc. Reverse Engineering Project

Reverse engineering study of [igloo.inc](https://www.igloo.inc) - an immersive 3D WebGL experience created by Abeto for Bureaux (2024).

## Tech Stack (Discovered)

| Category | Technologies |
|----------|-------------|
| 3D Rendering | Three.js, three-mesh-BVH, Custom GLSL shaders |
| UI Framework | Svelte |
| Animation | GSAP (ScrollTrigger) |
| Build Tool | Vite |
| 3D Modeling | Houdini, Blender |
| Texturing | Substance 3D Painter |
| UI Design | Figma, Photoshop, Affinity Photo |
| Sound | DaVinci Resolve |

## Key Techniques

### 1. Procedural Ice Blocks
Custom algorithm simulating ice crystal growth around base shapes (cube, cylinder, etc.) - faster than manual modeling and allows variation.

### 2. Custom Volume Exporter
VDB data → web-friendly compressed format for GPU-driven particle simulations.

### 3. Scroll-Driven Animations
GSAP ScrollTrigger ties camera movements, model transforms, and shader effects to scroll position.

### 4. WebGL-First UI
SDF textures for text rendering - enables glitch/scramble effects without DOM reflows.

### 5. Shader Effects
- Chromatic aberration
- Frost displacement
- Tech displacement
- Subsurface scattering (ice/glass)

## Project Structure

```
├── analysis/           # Reverse engineering notes and findings
├── assets/            # Extracted/recreated assets
├── shaders/           # GLSL shader analysis and recreations
├── src/               # Recreation experiments
└── docs/              # Documentation and references
```

## Resources

- [Awwwards Case Study](https://www.awwwards.com/sites/igloo-inc)
- [Abeto Studio](https://abeto.studio)
- [Three.js](https://threejs.org)
- [Threlte (Svelte + Three.js)](https://threlte.xyz)
- [GSAP ScrollTrigger](https://greensock.com/scrolltrigger)

## License

This project is for educational/research purposes only.
