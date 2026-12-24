"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ShrineState } from "@/lib/shrine";
import { cameraStep, GAP, loadedPhoto } from "@/lib/shrine";
import { fragmentShader, RELIEF, TURN_X, TURN_Y, vertexShader } from "@/lib/relief";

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
    vAlpha = smoothstep(0.35, 1.2, far) * (1.0 - smoothstep(4.0, 9.0, far)) * (0.35 + 0.65 * aSeed)
           * (0.65 + 0.35 * sin(uTime * 0.6 + aSeed * 50.0));
    gl_PointSize = min(uSize * (0.5 + aSeed) / far, uSize * 1.6);
    gl_Position = projectionMatrix * view;
  }
`;
const dustFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha * 0.95;
    gl_FragColor = vec4(vec3(0.95, 0.72, 0.36) * a, a);
  }
`;
const glowVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vFar;
  void main() {
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFar = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;
// Soft lamp glow or haze. The noise hides colour steps in the dark.
const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  varying float vFar;
  float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(1.0 - d, 0.0), 2.2) * uStrength;
    a *= smoothstep(0.6, 2.4, vFar) * (1.0 - smoothstep(6.0, 11.0, vFar));
    vec3 c = uColor * a + (noise(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.001, a);
    gl_FragColor = vec4(max(c, 0.0), 0.0);
  }
`;

type Props = { state: RefObject<ShrineState>; phone: boolean; onReady: (index: number, ready: boolean) => void };

function useStage() {
  // Turns page pixels into scene units: the canvas is 1 unit high.
  return useThree((s) => s.size);
}

function Figure({ index, state, onReady }: { index: number } & Omit<Props, "phone">) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const gl = useThree((s) => s.gl);
  const size = useStage();
  const uniforms = useMemo(
    () => ({
      uMap: { value: null as THREE.Texture | null },
      uDepth: { value: null as THREE.Texture | null },
      uRelief: { value: RELIEF },
      uLevel: { value: 0 },
      uSweep: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uAspect: { value: 1 },
    }),
    [],
  );

  useEffect(() => {
    const figure = state.current.items[index];
    let alive = true;
    const loaded: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();
    const load = async (url: string) => {
      const t = await loader.loadAsync(url);
      loaded.push(t);
      t.colorSpace = THREE.NoColorSpace;
      return t;
    };
    const start = async () => {
      // The same file the page already picked for this screen, so nothing downloads twice.
      const [map, depth] = await Promise.all([load(await loadedPhoto(figure.img)), load(`${figure.base}-depth.webp`)]);
      if (!alive) return loaded.forEach((t) => t.dispose());
      map.premultiplyAlpha = true;
      map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      depth.generateMipmaps = false;
      depth.minFilter = THREE.LinearFilter;
      const u = material.current!.uniforms;
      u.uMap.value = map;
      u.uDepth.value = depth;
      u.uAspect.value = figure.aspect;
      gl.initTexture(map);
      gl.initTexture(depth);
      mesh.current!.userData.ready = true;
      onReady(index, true);
    };
    start().catch(() => {}); // The normal photo stays in place.
    return () => {
      alive = false;
      onReady(index, false);
      loaded.forEach((t) => t.dispose());
    };
  }, [gl, index, onReady, state]);

  useFrame(() => {
    const m = mesh.current!;
    const s = state.current;
    const figure = s.items[index];
    m.visible = !!m.userData.ready && figure.level > 0.002;
    if (!m.visible) return;
    // Stands exactly where the photo stands on the page.
    const h = figure.height / size.height;
    m.scale.set(h * figure.aspect, h, h);
    m.position.set((figure.x - size.width / 2) / size.height, 0.5 - figure.y / size.height, -index * GAP * D);
    m.rotation.set(THREE.MathUtils.degToRad(TURN_Y) * -s.y, THREE.MathUtils.degToRad(TURN_X) * s.x, 0);
    const u = material.current!.uniforms;
    u.uLevel.value = figure.level;
    u.uSweep.value = figure.sweep;
    u.uPointer.value.set(s.x, s.y);
  });

  return (
    <mesh ref={mesh} visible={false} renderOrder={2}>
      <planeGeometry args={[1, 1, 120, 180]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent premultipliedAlpha depthTest={false} depthWrite={false} />
    </mesh>
  );
}

function Glow({ position, scale, color, strength, follow, state }: {
  position: [number, number, number]; scale: number; color: string; strength: number; follow?: number; state: RefObject<ShrineState>;
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(color).convertLinearToSRGB() }, uStrength: { value: strength } }),
    [color, strength],
  );
  // The haze behind a statue brightens with its light. The lamps do the opposite, so the space beside a statue stays empty.
  useFrame(() => {
    const { items } = state.current;
    const share = follow !== undefined ? items[follow].level : 1 - Math.max(...items.map((i) => i.level));
    material.current!.uniforms.uStrength.value = strength * share;
  });
  return (
    <mesh position={position} scale={scale}>
      <planeGeometry />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={glowVertex} fragmentShader={glowFragment} transparent premultipliedAlpha depthTest={false} depthWrite={false} />
    </mesh>
  );
}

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
  const size = useStage();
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
    u.uSize.value = size.height * gl.getPixelRatio() * 0.023;
  });
  return (
    <points frustumCulled={false} renderOrder={3}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={dustVertex} fragmentShader={dustFragment} transparent premultipliedAlpha depthTest={false} depthWrite={false} />
    </points>
  );
}

function Walker({ state }: { state: RefObject<ShrineState> }) {
  useFrame(({ camera }) => {
    const s = state.current;
    camera.position.set(s.x * 0.02, s.y * 0.012, cameraStep(s.progress, s.items.length) * D);
  });
  return null;
}

/** `bare` shows only the statue, without lamps, haze and dust. Used in the product view. */
export default function ShrineCanvas({ state, phone, count, awake, onReady, bare = false }: Props & { count: number; awake: boolean; bare?: boolean }) {
  const steps = Array.from({ length: count }, (_, i) => i);
  const side = phone ? 0 : 0.32;
  return (
    <Canvas
      flat
      linear
      frameloop={awake ? "always" : "never"}
      dpr={[1, phone ? 1.75 : 2]}
      camera={{ fov: FOV, position: [0, 0, D * 1.3], near: 0.05, far: 40 }}
      gl={{ alpha: true, antialias: true }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          steps.forEach((i) => onReady(i, false));
        });
      }}
    >
      <Walker state={state} />
      {!bare && steps.map((i) => (
        <group key={i}>
          <Glow state={state} follow={i} position={[side * 0.9, -0.12, -i * GAP * D - 0.6]} scale={2.3} color="#5a1720" strength={0.62} />
          {/* Lamps beside the path, seen while walking between statues. */}
          <Glow state={state} position={[-0.62, 0.16, (-i - 0.35) * GAP * D]} scale={0.62} color="#8a4a18" strength={0.5} />
          <Glow state={state} position={[0.74, -0.2, (-i - 0.6) * GAP * D]} scale={0.8} color="#7a3a16" strength={0.36} />
        </group>
      ))}
      {steps.map((i) => <Figure key={i} index={i} state={state} onReady={onReady} />)}
      {!bare && <Dust count={phone ? 160 : 520} depth={D * (GAP * count + 1)} />}
    </Canvas>
  );
}
