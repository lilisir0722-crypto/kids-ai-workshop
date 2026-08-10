import type { CreatureAppearance } from "@/lib/types";
import { TideCreatureGeo } from "@/components/TideCreatureGeo";
import { TideCreatureParts } from "@/components/TideCreatureParts";
import { partsCatalogComplete } from "@/lib/creatureParts/recolor";

type Props = {
  appearance: CreatureAppearance;
  size?: number;
  label?: string;
  score?: number;
  flip?: boolean;
};

function resolveRenderMode(): "parts" | "geo" {
  const raw =
    typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_CREATURE_RENDER
      : undefined;
  if (raw === "geo") return "geo";
  if (raw === "parts" || partsCatalogComplete()) return "parts";
  return "geo";
}

/** Public creature renderer — parts library by default, geometric fallback via NEXT_PUBLIC_CREATURE_RENDER=geo. */
export function TideCreature(props: Props) {
  if (resolveRenderMode() === "parts") {
    return <TideCreatureParts {...props} />;
  }
  return <TideCreatureGeo {...props} />;
}
