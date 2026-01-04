# Igloo Inc. Technical Analysis

## Overview

The Igloo Inc landing page is an immersive 3D WebGL experience serving as the parent brand for Pudgy Penguins. Uses scroll-driven narrative with 3D scenes.

## Core Visual Features

### Scene Transitions & Intro Animation
- Real-time intro animation rendered in-engine
- Custom GLSL shaders for consistent style
- Effects: chromatic aberration, frost, tech displacement

### Procedural Ice Blocks
- Custom algorithm simulates ice crystal growth inside container
- Grows crystals around base shapes (cube, cylinder, etc.)
- Faster than manual modeling, allows easy variation

### Interactive Particle Simulation
- Particles morph into shapes based on selected link
- Custom VDB → web-friendly format exporter
- GPU-driven simulation
- Particle color/glow responds to speed

### WebGL-Based UI
- UI rendered in WebGL, not HTML/CSS
- SDF (Signed Distance Field) textures for text
- Enables glitch/scramble effects without DOM reflows

## Performance Optimizations

- Async texture loading and shader compilation
- Low initial bundle size
- Lazy-loading models and textures
- Draco/meshopt compression
- Geometry instancing
- three-mesh-BVH for accelerated raycasting
- Continuous profiling on low-end devices

## Shader Effects to Analyze

1. Chromatic aberration post-processing
2. Frost/ice displacement
3. Subsurface scattering for ice materials
4. Text scramble/glitch effects
5. Particle glow based on velocity

## Network Analysis TODO

## Network + Bundle Findings

See `analysis/NETWORK.md` for asset inventory, scene flow, and shader/post-processing notes extracted from `App3D-a4499465.js`.

## Remaining TODO

- [ ] Map scroll positions to scene states (exact progress thresholds)
- [ ] Document any API calls or analytics
