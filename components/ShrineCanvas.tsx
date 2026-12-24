"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ShrineState } from "@/lib/shrine";
import { cameraStep, loadedPhoto } from "@/lib/shrine";
import { fragmentShader, RELIEF, TURN_X, TURN_Y, vertexShader } from "@/lib/relief";

const FOV = 20;
/** From this distance the canvas shows exactly 1 unit from top to bottom. */
const D = 0.5 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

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
    m.position.set((figure.x - size.width / 2) / size.height, 0.5 - figure.y / size.height, 0);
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

function Walker({ state }: { state: RefObject<ShrineState> }) {
  useFrame(({ camera }) => {
    const s = state.current;
    camera.position.set(s.x * 0.02, s.y * 0.012, cameraStep(s.progress) * D);
  });
  return null;
}

/** The statue in the product view, as a 3D relief. */
export default function ShrineCanvas({ state, phone, onReady }: Props) {
  return (
    <Canvas
      flat
      linear
      dpr={[1, phone ? 1.75 : 2]}
      camera={{ fov: FOV, position: [0, 0, D * 1.3], near: 0.05, far: 40 }}
      gl={{ alpha: true, antialias: true }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onReady(0, false);
        });
      }}
    >
      <Walker state={state} />
      <Figure index={0} state={state} onReady={onReady} />
    </Canvas>
  );
}
