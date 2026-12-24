"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

const FOV = 20;
/** From this distance the canvas shows exactly 1 unit from top to bottom. */
const D = 0.5 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.11 + aSeed * 40.0) * 0.05;
    p.y += mod(uTime * 0.008 * (0.5 + aSeed) + aSeed * 7.0, 1.7) - 0.85;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    float far = -view.z;
    vAlpha = smoothstep(0.35, 1.2, far) * (1.0 - smoothstep(4.0, 9.0, far)) * (0.55 + 0.45 * aSeed)
           * (0.8 + 0.2 * sin(uTime * 0.6 + aSeed * 50.0));
    gl_PointSize = min(uSize * (0.5 + aSeed) / far, uSize * 1.6);
    gl_Position = projectionMatrix * view;
  }
`;
const dustFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, d) * vAlpha;
    gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * a, a);
  }
`;

/** Same numbers every time, so the dust does not jump between visits. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

function Dust({ count, depth }: { count: number; depth: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const [positions, seeds] = useMemo(() => {
    const r = random(7);
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p.set([(r() - 0.5) * 4, 0, D * 1.2 - r() * depth], i * 3);
      s[i] = r();
    }
    return [p, s];
  }, [count, depth]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSize: { value: 1 } }), []);
  useFrame((_, delta) => {
    const u = material.current!.uniforms;
    u.uTime.value += Math.min(delta, 0.1);
    u.uSize.value = size.height * gl.getPixelRatio() * 0.026;
  });
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={dustVertex} fragmentShader={dustFragment} transparent premultipliedAlpha depthTest={false} depthWrite={false} />
    </points>
  );
}

/** Fine gold dust floating behind the featured statues on the home page. */
export default function DustCanvas({ phone, awake }: { phone: boolean; awake: boolean }) {
  return (
    <Canvas
      flat
      linear
      frameloop={awake ? "always" : "never"}
      dpr={[1, phone ? 1.75 : 2]}
      camera={{ fov: FOV, position: [0, 0, D], near: 0.05, far: 40 }}
      gl={{ alpha: true, antialias: false }}
      style={{ pointerEvents: "none" }}
    >
      <Dust count={phone ? 90 : 280} depth={D * 4} />
    </Canvas>
  );
}
