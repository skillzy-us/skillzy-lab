type ChipSpriteProps = {
  /** "mark" = compact 2-pin sidebar logo mark. "full" = complete character. */
  variant?: "mark" | "full";
  size?: number;
  /** Body/face-plate color. */
  color?: string;
  /** Pin color (full variant only — mark variant reuses `color` throughout). */
  accent?: string;
  className?: string;
};

/**
 * "Chip Sprite" — the Skillzy mascot: a microchip character with pins and a
 * screen face. Pulled 1:1 from the two renderings used in
 * Skillzy AI Lab.dc.html (sidebar logo mark + continue-lab hero mascot).
 */
export default function ChipSprite({
  variant = "full",
  size = 120,
  color,
  accent,
  className,
}: ChipSpriteProps) {
  if (variant === "mark") {
    const fill = color ?? "oklch(70% 0.16 340)";
    return (
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className={className}
        aria-hidden="true"
      >
        <rect x="26" y="26" width="68" height="68" rx="16" fill={fill} />
        <rect x="42" y="46" width="36" height="30" rx="10" fill="oklch(97% 0.01 80)" />
        <circle cx="53" cy="61" r="5" fill="oklch(24% 0.02 60)" />
        <circle cx="67" cy="61" r="5" fill="oklch(24% 0.02 60)" />
        <rect x="14" y="48" width="12" height="7" rx="3.5" fill={fill} />
        <rect x="14" y="64" width="12" height="7" rx="3.5" fill={fill} />
        <rect x="94" y="48" width="12" height="7" rx="3.5" fill={fill} />
        <rect x="94" y="64" width="12" height="7" rx="3.5" fill={fill} />
      </svg>
    );
  }

  const body = color ?? "oklch(80% 0.14 340)";
  const pins = accent ?? "oklch(55% 0.12 340)";
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <rect x="14" y="40" width="12" height="7" rx="3.5" fill={pins} />
      <rect x="14" y="56" width="12" height="7" rx="3.5" fill={pins} />
      <rect x="14" y="72" width="12" height="7" rx="3.5" fill={pins} />
      <rect x="94" y="40" width="12" height="7" rx="3.5" fill={pins} />
      <rect x="94" y="56" width="12" height="7" rx="3.5" fill={pins} />
      <rect x="94" y="72" width="12" height="7" rx="3.5" fill={pins} />
      <rect x="40" y="14" width="7" height="12" rx="3.5" fill={pins} />
      <rect x="56" y="14" width="7" height="12" rx="3.5" fill={pins} />
      <rect x="72" y="14" width="7" height="12" rx="3.5" fill={pins} />
      <rect x="40" y="94" width="7" height="12" rx="3.5" fill={pins} />
      <rect x="56" y="94" width="7" height="12" rx="3.5" fill={pins} />
      <rect x="72" y="94" width="7" height="12" rx="3.5" fill={pins} />
      <rect x="26" y="26" width="68" height="68" rx="16" fill={body} />
      <rect x="42" y="46" width="36" height="30" rx="10" fill="oklch(97% 0.01 80)" />
      <circle cx="53" cy="61" r="5" fill="oklch(24% 0.02 60)" />
      <circle cx="67" cy="61" r="5" fill="oklch(24% 0.02 60)" />
      <circle cx="55" cy="59" r="1.4" fill="white" />
      <circle cx="69" cy="59" r="1.4" fill="white" />
      <circle cx="40" cy="70" r="5" fill="oklch(85% 0.13 20 / 0.7)" />
      <circle cx="80" cy="70" r="5" fill="oklch(85% 0.13 20 / 0.7)" />
    </svg>
  );
}
