/** Relief depth, as a share of the statue height. */
export const RELIEF = 0.14;
/** Turn each way in degrees: 6 in total from side to side. */
export const TURN_X = 3;
export const TURN_Y = 1.5;

export const vertexShader = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uRelief;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += (texture2D(uDepth, uv).r - 0.5) * uRelief;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

// Colours pass straight through, so at rest the statue matches the photo exactly.
export const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uLevel;
  uniform float uSweep;
  uniform vec2 uPointer;
  uniform float uAspect;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.004) discard;
    vec3 base = c.rgb / c.a;

    // Gold only: warm, bright and yellow. Skips copper, blue, red and turquoise.
    float gold = smoothstep(0.12, 0.35, base.g - base.b) * smoothstep(0.25, 0.6, base.r)
               * smoothstep(0.55, 0.72, base.g / max(base.r, 0.001));

    float along = vUv.x * uAspect * 0.8 + vUv.y * 0.6;
    float centre = mix(-0.4, uAspect * 0.8 + 1.0, uSweep);
    float band = exp(-pow((along - centre) / 0.13, 2.0));

    vec2 at = uPointer * 0.5 + 0.5;
    vec2 d = (vUv - at) * vec2(uAspect, 1.0);
    float lamp = exp(-dot(d, d) * 5.0) * min(length(uPointer) * 2.0, 1.0);

    vec3 lit = base * uLevel;
    lit += base * vec3(1.0, 0.86, 0.6) * (band * gold * 0.55 + lamp * 0.14) * uLevel;
    gl_FragColor = vec4(lit * c.a, c.a);
  }
`;
