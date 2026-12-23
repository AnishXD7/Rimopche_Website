"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { StatueImage } from "@/content/statues";
import { fragmentShader, RELIEF, TURN_X, TURN_Y, vertexShader } from "@/lib/relief";
import type { StatueLight } from "@/lib/statue-light";

/** The canvas is 12% larger than the photo, so edges have room to move. */
const OVERSCAN = 1.12;
const FOV = 14;
const DISTANCE = OVERSCAN / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
type Props = { image: StatueImage; light: RefObject<StatueLight>; onReady: (ready: boolean) => void };

function Relief({ image, light: lightRef, onReady }: Props) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const aspect = image.width / image.height;

  const uniforms = useMemo(
    () => ({
      uMap: { value: null as THREE.Texture | null },
      uDepth: { value: null as THREE.Texture | null },
      uRelief: { value: RELIEF },
      uLevel: { value: 0 },
      uSweep: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uAspect: { value: aspect },
    }),
    [aspect],
  );

  useEffect(() => {
    const light = lightRef.current;
    let alive = true;
    const loader = new THREE.TextureLoader();
    const loaded: THREE.Texture[] = [];
    const load = async (url: string) => {
      const t = await loader.loadAsync(url);
      loaded.push(t);
      return t;
    };

    // The same file the page's <img> would pick for this screen.
    const needed = gl.domElement.clientWidth * gl.getPixelRatio();
    const width = image.widths.find((w) => w >= needed) ?? image.width;

    Promise.all([load(`${image.base}-${width}.webp`), load(`${image.base}-depth.webp`)])
      .then(([map, depth]) => {
        if (!alive) {
          loaded.forEach((t) => t.dispose());
          return;
        }
        map.premultiplyAlpha = true;
        map.colorSpace = THREE.NoColorSpace;
        map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        depth.colorSpace = THREE.NoColorSpace;
        depth.generateMipmaps = false;
        depth.minFilter = THREE.LinearFilter;
        const u = material.current!.uniforms;
        u.uMap.value = map;
        u.uDepth.value = depth;
        gl.initTexture(map);
        gl.initTexture(depth);
        light.invalidate = invalidate;
        mesh.current!.visible = true;
        onReady(true);
      })
      .catch(() => {
        // The normal photo stays in place.
      });

    const lost = (e: Event) => {
      e.preventDefault();
      onReady(false);
    };
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", lost);

    return () => {
      alive = false;
      canvas.removeEventListener("webglcontextlost", lost);
      light.invalidate = () => {};
      onReady(false);
      loaded.forEach((t) => t.dispose());
    };
  }, [gl, image, invalidate, lightRef, onReady]);

  useFrame(() => {
    if (!mesh.current || !material.current) return;
    const light = lightRef.current;
    const u = material.current.uniforms;
    u.uLevel.value = light.level;
    u.uSweep.value = light.sweep;
    u.uPointer.value.set(light.x, light.y);
    mesh.current.rotation.y = THREE.MathUtils.degToRad(TURN_X) * light.x;
    mesh.current.rotation.x = THREE.MathUtils.degToRad(TURN_Y) * -light.y;
  });

  return (
    <mesh ref={mesh} visible={false}>
      <planeGeometry args={[aspect, 1, 160, Math.round(160 / aspect)]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        premultipliedAlpha
      />
    </mesh>
  );
}

export default function StatueCanvas(props: Props) {
  return (
    <Canvas
      flat
      linear
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 0.1, far: 20 }}
      gl={{ alpha: true, antialias: true }}
      style={{ pointerEvents: "none" }}
    >
      <Relief {...props} />
    </Canvas>
  );
}
