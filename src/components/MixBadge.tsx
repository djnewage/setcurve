import type { Mix } from "@/lib/mixes";

interface MixBadgeProps {
  mix: Mix;
}

const levels = {
  good: { label: "Good mix", style: "text-good" },
  stretch: { label: "Stretch", style: "text-stretch" },
  clash: { label: "Clash", style: "text-clash" },
};

export default function MixBadge({ mix }: MixBadgeProps) {
  const { label, style } = levels[mix.level];

  return (
    <p className="pl-8 text-xs text-faint">
      <span className={`font-medium ${style}`}>{label}</span> {mix.reason}
    </p>
  );
}
