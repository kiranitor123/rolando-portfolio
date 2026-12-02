import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Html, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { ArchitectureLayer } from "../data/portfolio";
import type { ResolvedScheme } from "../hooks/useColorScheme";

interface ArchitectureStack3DProps {
  layers: ArchitectureLayer[];
  activeLayerId: ArchitectureLayer["id"];
  onSelectLayer: (id: ArchitectureLayer["id"]) => void;
  scheme: ResolvedScheme;
  isPaused: boolean;
  resetSignal: number;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function getPalette(scheme: ResolvedScheme) {
  if (scheme === "light") {
    return {
      bg: "#f5f3ee",
      plateActive: "#ffffff",
      plateIdle: "#e5e0d5",
      edgeActive: "#c8431b",
      edgeIdle: "#4a6578",
      accent: "#c8431b",
      steel: "#2c526b",
      conduit: "#8a96a3",
      labelBg: "#14181f",
      labelFg: "#f5f3ee",
    };
  }
  return {
    bg: "#0b0e13",
    plateActive: "#1a2330",
    plateIdle: "#111722",
    edgeActive: "#f06438",
    edgeIdle: "#4a7c9b",
    accent: "#f06438",
    steel: "#5a8ead",
    conduit: "#35455b",
    labelBg: "#f3f1ec",
    labelFg: "#0b0e13",
  };
}

interface LayerPlateProps {
  layer: ArchitectureLayer;
  index: number;
  isActive: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
  palette: ReturnType<typeof getPalette>;
  animateMotion: boolean;
}

function LayerPlate({
  layer,
  index,
  isActive,
  isHovered,
  onSelect,
  onHoverChange,
  palette,
  animateMotion,
}: LayerPlateProps) {
  const groupRef = useRef<THREE.Group>(null);

  const subModules = useMemo(() => {
    if (index === 0) {
      // L4 Frontend: 3 modular UI surface blocks (Design system grid)
      return [
        { pos: [-0.95, 0.14, 0.15] as const, size: [0.85, 0.1, 1.35] as const },
        { pos: [0.15, 0.14, -0.25] as const, size: [1.05, 0.1, 0.65] as const },
        { pos: [0.55, 0.14, 0.45] as const, size: [0.7, 0.1, 0.55] as const },
      ];
    }
    if (index === 1) {
      // L3 Reactive State & Streams: parallel channel bars
      return [
        { pos: [-0.75, 0.14, 0] as const, size: [0.42, 0.12, 1.5] as const },
        { pos: [0, 0.14, 0] as const, size: [0.42, 0.12, 1.5] as const },
        { pos: [0.75, 0.14, 0] as const, size: [0.42, 0.12, 1.5] as const },
      ];
    }
    if (index === 2) {
      // L2 Backend APIs: Dual service cores (Node.js + Java/Spring)
      return [
        { pos: [-0.62, 0.16, 0] as const, size: [1.0, 0.16, 1.1] as const },
        { pos: [0.62, 0.16, 0] as const, size: [1.0, 0.16, 1.1] as const },
      ];
    }
    // L1 Cloud & Persistence: 4 infrastructure nodes
    return [
      { pos: [-0.75, 0.15, -0.45] as const, size: [0.75, 0.14, 0.6] as const },
      { pos: [0.75, 0.15, -0.45] as const, size: [0.75, 0.14, 0.6] as const },
      { pos: [-0.75, 0.15, 0.45] as const, size: [0.75, 0.14, 0.6] as const },
      { pos: [0.75, 0.15, 0.45] as const, size: [0.75, 0.14, 0.6] as const },
    ];
  }, [index]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const targetZ = isActive ? 0.52 : isHovered ? 0.22 : 0;
    const floatY = animateMotion
      ? Math.sin(state.clock.elapsedTime * 1.1 + index * 0.9) * 0.025
      : 0;
    const targetY = layer.yOffset + floatY;

    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, Math.min(1, delta * 8));
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, Math.min(1, delta * 8));
  });

  const highlighted = isActive || isHovered;
  const edgeColor = highlighted ? palette.edgeActive : palette.edgeIdle;
  const plateColor = isActive ? palette.plateActive : palette.plateIdle;

  return (
    <group
      ref={groupRef}
      position={[0, layer.yOffset, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHoverChange(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
        onHoverChange(false);
      }}
    >
      {/* Main Architectural Slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.14, 2.05]} />
        <meshStandardMaterial
          color={plateColor}
          roughness={0.55}
          metalness={0.2}
        />
        <Edges threshold={15} color={edgeColor} lineWidth={isActive ? 2.2 : 1.1} />
      </mesh>

      {/* Architectural Sub-Modules on Slab */}
      {subModules.map((mod, mIdx) => (
        <mesh key={mIdx} position={[mod.pos[0], mod.pos[1], mod.pos[2]]}>
          <boxGeometry args={[mod.size[0], mod.size[1], mod.size[2]]} />
          <meshStandardMaterial
            color={isActive ? palette.accent : palette.steel}
            roughness={0.45}
            metalness={0.25}
            transparent
            opacity={isActive ? 0.88 : 0.35}
          />
          <Edges
            threshold={15}
            color={isActive ? palette.accent : palette.edgeIdle}
            lineWidth={1}
          />
        </mesh>
      ))}

      {/* Crisp Pinned Coordinate Label */}
      <Html
        position={[1.72, 0.04, 0]}
        center={false}
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            fontWeight: 600,
            padding: "3px 7px",
            borderRadius: "2px",
            whiteSpace: "nowrap",
            backgroundColor: isActive ? palette.accent : palette.labelBg,
            color: isActive ? "#ffffff" : palette.labelFg,
            border: `1px solid ${isActive ? palette.accent : palette.edgeIdle}`,
            opacity: isActive || isHovered ? 1 : 0.78,
            transition: "opacity 150ms ease, background-color 150ms ease",
          }}
        >
          {layer.code}
        </div>
      </Html>
    </group>
  );
}

function SignalConduits({
  palette,
  animateMotion,
}: {
  palette: ReturnType<typeof getPalette>;
  animateMotion: boolean;
}) {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const columns = useMemo(
    () => [
      [-1.15, -0.68],
      [1.15, -0.68],
      [-1.15, 0.68],
      [1.15, 0.68],
    ],
    []
  );

  useFrame((state) => {
    if (!animateMotion) return;
    const t = state.clock.elapsedTime;
    pulseRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const cycle = ((t * 0.42 + i * 0.25) % 1) * 2.7 - 1.35;
      mesh.position.y = cycle;
    });
  });

  return (
    <group>
      {columns.map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh>
            <cylinderGeometry args={[0.016, 0.016, 2.85, 8]} />
            <meshBasicMaterial color={palette.conduit} transparent opacity={0.6} />
          </mesh>
          <mesh
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
            position={[0, -1.35 + idx * 0.6, 0]}
          >
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshBasicMaterial color={palette.accent} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CameraRig({
  controlsRef,
  resetSignal,
  animateMotion,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  resetSignal: number;
  animateMotion: boolean;
}) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    camera.position.set(4.6, 2.35, 5.15);
    if (controlsRef.current) {
      controlsRef.current.target.set(0.35, 0, 0);
      controlsRef.current.update();
    }
  }, [resetSignal, camera, controlsRef]);

  useFrame((state) => {
    if (!animateMotion || !groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.08;
  });

  return <group ref={groupRef} />;
}

function ArchitectureScene({
  layers,
  activeLayerId,
  onSelectLayer,
  scheme,
  isPaused,
  resetSignal,
}: ArchitectureStack3DProps) {
  const [hoveredId, setHoveredId] = useState<ArchitectureLayer["id"] | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const palette = getPalette(scheme);
  const animateMotion = !isPaused && !prefersReducedMotion;

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [4.6, 2.35, 5.15], fov: 36 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <color attach="background" args={[palette.bg]} />
      <ambientLight intensity={scheme === "light" ? 1.15 : 0.75} />
      <directionalLight position={[6, 9, 6]} intensity={scheme === "light" ? 1.1 : 1.35} />
      <directionalLight position={[-5, -4, -4]} intensity={0.45} color={palette.steel} />

      <CameraRig
        controlsRef={controlsRef}
        resetSignal={resetSignal}
        animateMotion={animateMotion}
      />

      <group position={[-0.25, 0, 0]} rotation={[0, -0.32, 0]}>
        <SignalConduits palette={palette} animateMotion={animateMotion} />
        {layers.map((layer, index) => (
          <LayerPlate
            key={layer.id}
            layer={layer}
            index={index}
            isActive={activeLayerId === layer.id}
            isHovered={hoveredId === layer.id}
            onSelect={() => onSelectLayer(layer.id)}
            onHoverChange={(h) => setHoveredId(h ? layer.id : null)}
            palette={palette}
            animateMotion={animateMotion}
          />
        ))}
      </group>

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.85}
        target={[0.35, 0, 0]}
      />
    </Canvas>
  );
}

function StaticArchitectureFallback({
  layers,
  activeLayerId,
  onSelectLayer,
}: Pick<ArchitectureStack3DProps, "layers" | "activeLayerId" | "onSelectLayer">) {
  return (
    <div
      style={{
        height: "100%",
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "0.65rem",
      }}
    >
      {layers.map((layer) => {
        const active = layer.id === activeLayerId;
        return (
          <button
            key={layer.id}
            type="button"
            onClick={() => onSelectLayer(layer.id)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0.85rem 1rem",
              borderRadius: "4px",
              border: active ? "1px solid var(--accent)" : "1px solid var(--border)",
              backgroundColor: active ? "var(--bg-elevated)" : "var(--bg-panel)",
              color: "var(--ink)",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: active ? "var(--accent)" : "var(--steel)" }}>
              {layer.code}
            </span>
            <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>{layer.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ArchitectureStack3D(props: ArchitectureStack3DProps) {
  return (
    <WebGLErrorBoundary
      fallback={
        <StaticArchitectureFallback
          layers={props.layers}
          activeLayerId={props.activeLayerId}
          onSelectLayer={props.onSelectLayer}
        />
      }
    >
      <ArchitectureScene {...props} />
    </WebGLErrorBoundary>
  );
}
