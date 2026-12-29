import { Line } from "@react-three/drei";
import { useMemo, useState } from "react";
import { calculateMinimumCurvature, estimateTrajectoryPointAtTvd } from "../../math/minimumCurvature.ts";
import type { VisibleWell } from "../../types/visibleWell.ts";
import { WellLabel } from "./WellLabel.tsx";
import { MAP_CENTER } from "../../constants/map.ts";

type WellPathProps = {
  well: VisibleWell;
  isSelected: boolean;
  onSelect: (well: VisibleWell) => void;
};

export function WellPath({
  well,
  isSelected,
  onSelect,
}: WellPathProps) {
  const [hovered, setHovered] = useState(false);

  const trajectory = useMemo(() => {
    const calc = calculateMinimumCurvature(well.survey);
    console.log(`Well ${well.name}: trajectory calculated with ${calc.length} points`, calc);
    return calc;
  }, [well]);

  const points = useMemo(() => {
    const mapped = trajectory.map((p) => [
      p.east + (well.surface.east - MAP_CENTER.east),
      -(p.tvd - well.surface.elevation),
      -(p.north + (well.surface.north - MAP_CENTER.north)),
    ]) as [number, number, number][];
    console.log(`Well ${well.name}: points array has ${mapped.length} points`, mapped);
    return mapped;
  }, [trajectory, well]);

  const color = isSelected ? "#ffcc00" : hovered ? "#7df9ff" : well.color;

  const formationMarkers = useMemo(() => (well.formationTops ?? []).map((top) => {
    const point = estimateTrajectoryPointAtTvd(trajectory, top.tvd);
    if (!point) return null;
    return {
      top,
      position: [
        point.east + (well.surface.east - MAP_CENTER.east),
        -(point.tvd - well.surface.elevation),
        -(point.north + (well.surface.north - MAP_CENTER.north)),
      ] as [number, number, number],
    };
  }).filter((marker): marker is { top: NonNullable<VisibleWell["formationTops"]>[number]; position: [number, number, number] } => marker !== null),
  [trajectory, well]);

  const formationVolumes = useMemo(() => (well.formationVolumes ?? []).map((volume) => {
    return {
      volume,
      topTvd: volume.topTvd,
      bottomTvd: volume.bottomTvd,
    };
  }), [well]);

  // Guard against empty trajectory after all hooks have run.
  if (points.length < 1) {
    console.warn(`Well ${well.name}: No points to render!`);
    return <group />;
  }

  const wellheadPosition = points[0];
  const tdPosition = points[points.length - 1];

  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onSelect(well);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Wellhead - orange sphere at surface */}
      <mesh position={wellheadPosition}>
        <sphereGeometry args={[8, 32, 32]} />
        <meshStandardMaterial color="#ff8c00" />
      </mesh>

      {/* Well trajectory line */}
      {points.length >= 2 && (
        <Line points={points} color={color} lineWidth={isSelected ? 4 : 2} />
      )}

      {formationVolumes.map((layer) => {
        const topY = -(layer.topTvd - well.surface.elevation);
        const bottomY = -(layer.bottomTvd - well.surface.elevation);
        const height = Math.abs(bottomY - topY);
        const centerY = (topY + bottomY) / 2;

        return (
          <mesh key={`${layer.volume.name}-${layer.volume.topTvd}-${layer.volume.bottomTvd}`} position={[0, centerY, 0]}>
            <boxGeometry args={[6000, height, 6000]} />
            <meshStandardMaterial
              color={layer.volume.color}
              transparent
              opacity={0.22}
              depthWrite={false}
              side={2}
            />
          </mesh>
        );
      })}

      {formationMarkers.map((marker) => (
        <group key={`${marker.top.name}-${marker.top.tvd}`}>
          <mesh position={marker.position}>
            <sphereGeometry args={[6, 24, 24]} />
            <meshStandardMaterial color={marker.top.color ?? "#9bffca"} />
          </mesh>
        </group>
      ))}

      {/* Well label at TD */}
      <WellLabel name={well.name} position={tdPosition} />
    </group>
  );
}
