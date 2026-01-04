# Network + Bundle Findings

## Entry HTML

- HTML loads `https://www.igloo.inc/assets/index-11faa5bc.js`
- Loader app injects an ASCII preloader and then imports `assets/App3D-a4499465.js`

## Runtime Architecture (from App3D chunk)

- Framework: Svelte app bootstraps `App3D` and checks for WebGL2 support.
- Render stack: Three.js + custom shader materials + GSAP (ScrollTrigger) + custom compositor.
- Scene flow: three scroll scenes (`igloo`, `cubes`, `entry`) are rendered into offscreen buffers and blended in a global fullscreen pass. A separate detail scene renders when a portfolio item is open.
- UI: WebGL-based UI using SDF datatextures (not DOM text), plus interactive hit areas.

## Scene Flow (high-level)

- `igloo` scene: igloo, mountains, terrain patches, ice materials, LUT color grade.
- `cubes` scene: stacked draco cubes with inner objects, plexus lines, background shapes, fuzzy text.
- `entry` scene: particles, floating objects, volumetric effects, link selection UI.
- Detail scene: focused project view; toggled via router with scroll locking.

## Asset Inventory (static names in bundle)

### Draco models (.drc)
- `blurrytext_cylinder.drc`
- `blurrytext.drc`
- `ceilingsmoke.drc`
- `cubes/background_shapes.drc`
- `floor.drc`
- `ground.drc`
- `igloo.drc`
- `igloo/igloo_cage.drc`
- `igloo/igloo_outline.drc`
- `igloo/patch.drc`
- `intro_particles.drc`
- `mountain.drc`
- `shattered_ring_smoke.drc`
- `shattered_ring.drc`
- `shattered_ring2.drc`
- `smoke_trail.drc`
- Dynamic draco: `cubes/${obj}.drc` and `${innerobject}.drc` from portfolio data.

### Textures
- EXR: `cubes_env.exr`
- PNG: `cubes/advect.png`, `cubes/bg.png`, `uv/uvchecker-srgb.png`, `perlin-datatexture.png`
- KTX2: `bokeh.ktx2`, `caustics.ktx2`, `clouds_noise.ktx2`, `mosaic.ktx2`, `wind_noise.ktx2`, `shapes_blurred.ktx2`
- KTX2 (igloo): `igloo/ground_color.ktx2`, `igloo/ground_glow.ktx2`, `igloo/ground_sansigloo_color.ktx2`, `igloo/igloo_color.ktx2`, `igloo/igloo_exploded_color.ktx2`, `igloo/igloo_scene.ktx2`, `igloo/mountain_color.ktx2`, `igloo/numbers.ktx2`, `igloo/triangles_tiling.ktx2`
- KTX2 (cubes): `cubes/blurrytext_atlas.ktx2`, `cubes/cube_scene.ktx2`, `cubes/dot_pattern.ktx2`, plus dynamic `cubes/${obj}_roughness.ktx2`, `cubes/${obj}_normal.ktx2`, `cubes/${innerobject}_color.ktx2`
- KTX2 (UI/SDF): `ui/arrow-datatexture.ktx2`, `ui/close-datatexture.ktx2`, `ui/logo-datatexture.ktx2`, `ui/sound-datatexture.ktx2`, `ui/visit-datatexture.ktx2`, `scroll-datatexture.ktx2`, `numbers-datatexture.ktx2`, `frost-datatexture.ktx2`, `perlin-datatexture.ktx2`
- KTX2 (data/noise): `noises/blue-8-128-rgb.ktx2`

### Volumetric links
- Volume data is loaded as `volumes/${vdb}.ktx2` with 3D textures.
- Known VDB keys from bundle data: `peachesbody_64`, `x_64`, `medium_32`.

### Audio (.ogg)
- `beeps.ogg`, `beeps2.ogg`, `beeps3.ogg`
- `click-project.ogg`, `enter-project.ogg`, `leave-project.ogg`
- `circles.ogg`, `particles.ogg`, `shard.ogg`, `wind.ogg`
- `igloo.ogg`, `room.ogg`, `music-highq.ogg`
- `logo.ogg`, `manifesto.ogg`, `project-text.ogg`, `ui-long.ogg`, `ui-short.ogg`

### Fonts
- `IBMPlexMono-Regular` and `IBMPlexMono-Medium` (woff/woff2)

## Shader/Post Notes

- Post-processing includes RGB shift/chromatic aberration and LUT-based color grading.
- Multiple custom shader materials for ice transmission, frost displacement, smoke, plexus lines, and UI SDF rendering.
