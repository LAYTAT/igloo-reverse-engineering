# Shader Analysis

## Shaders to Reverse Engineer

### 1. Chromatic Aberration
Post-processing effect splitting RGB channels with offset.

```glsl
// Basic chromatic aberration concept
vec2 offset = vec2(0.01, 0.0);
float r = texture2D(tDiffuse, vUv + offset).r;
float g = texture2D(tDiffuse, vUv).g;
float b = texture2D(tDiffuse, vUv - offset).b;
gl_FragColor = vec4(r, g, b, 1.0);
```

### 2. Ice/Frost Material
- Subsurface scattering approximation
- Refraction with environment map
- Fresnel effect for edge glow

### 3. Displacement/Glitch
- Vertex displacement based on noise
- UV distortion for transitions

### 4. Particle Velocity Glow
- Color based on particle speed
- Additive blending for glow

### 5. SDF Text Rendering
- Signed distance field for crisp text at any scale
- Enables smooth animations and effects

## Resources

- [The Book of Shaders](https://thebookofshaders.com)
- [Shadertoy](https://shadertoy.com)
- [Three.js Shader Examples](https://threejs.org/examples/?q=shader)
