import { useId, useMemo } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./glass.css";

/**
 * Optical "liquid glass" material.
 *
 * Structure (bottom -> top):
 *   0. source      — optional duplicated backdrop, genuinely displaced by SVG
 *   1. refraction  — backdrop blur / saturate (the live backdrop)
 *   2. tint        — thin, near-invisible color body
 *   3. specular    — directional environment reflections
 *   4. curve       — corner-following light arcs
 *   5. rim         — conic edge light around the contour
 *   6. bevel       — inner/outer micro edge lighting
 *   7. grain       — micro texture that kills banding
 *   8. content     — your children
 *
 * The SVG filter is generated per-instance, so every panel can have its own
 * strength without conflicting ids.
 */

export type GlassMaterialProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  style?: CSSProperties;

  /** Corner curvature. Number = px, string = any CSS length. */
  radius?: number | string;
  /** Glass body color. Use low alpha for a clear material. */
  tint?: string;
  /** Backdrop blur in px (keep low: 6–12 for UI, more for showcase). */
  blur?: number;
  saturate?: number;
  brightness?: number;
  /**
   * Displacement strength in px for `refractionSource`.
   * Without a source this is inert: CSS cannot bend the live page backdrop.
   */
  refraction?: number;
  /**
   * Duplicate of the backdrop you want to genuinely refract. It is rendered
   * inside the glass, clipped to its shape and displaced by the SVG lens.
   * Use `sourceStyle` to align the copy with the real backdrop behind it.
   */
  refractionSource?: ReactNode;
  sourceClassName?: string;
  sourceStyle?: CSSProperties;
  /** Organic turbulence mixed into the edge field (0–0.35). */
  ripple?: number;
  /** Seed for the ripple field, useful for making panels feel unique. */
  seed?: number;
  /** Rim light strength (0–1). */
  rim?: number;
  /** Specular reflection strength (0–1). */
  reflection?: number;
  /** Shadow / thickness strength (0–1). */
  depth?: number;
  /** Micro grain (0–0.15). */
  grain?: number;
  /** Light direction in degrees. */
  lightAngle?: number;
  /** Accessibility label only needed when the glass itself is interactive. */
  ariaLabel?: string;
  role?: string;
  tabIndex?: number;
};

const makeRamp = (axis: "x" | "y") =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" preserveAspectRatio="none">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="${axis === "x" ? 1 : 0}" y2="${axis === "x" ? 0 : 1}">` +
      `<stop offset="0" stop-color="rgb(0,0,0)"/><stop offset="1" stop-color="rgb(255,0,0)"/>` +
      `</linearGradient></defs><rect width="256" height="256" fill="url(#g)"/></svg>`
  )}`;

// Red channel = horizontal ramp, green channel = vertical ramp.
// feDisplacementMap reads R as dx and G as dy, so blending the two by screen
// produces a radial-ish "lens" vector field: no bend in the centre, maximum
// bend at the edges.
const LENS_X = makeRamp("x");
const LENS_Y = makeRamp("y");

export default function GlassMaterial({
  children,
  className = "",
  contentClassName = "",
  style,
  radius = 26,
  tint = "rgba(255, 255, 255, 0.08)",
  blur = 9,
  saturate = 1.18,
  brightness = 1.02,
  refraction = 28,
  refractionSource,
  sourceClassName = "",
  sourceStyle,
  ripple = 0.12,
  seed = 7,
  rim = 0.95,
  reflection = 0.6,
  depth = 0.65,
  grain = 0.05,
  lightAngle = 212,
  ariaLabel,
  role,
  tabIndex,
}: GlassMaterialProps) {
  const rawId = useId();
  const filterId = useMemo(
    () => `omg-refract-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [rawId]
  );

  const cssVars = {
    "--omg-radius": typeof radius === "number" ? `${radius}px` : radius,
    "--omg-tint": tint,
    "--omg-blur": `${blur}px`,
    "--omg-saturate": saturate,
    "--omg-brightness": brightness,
    "--omg-rim": rim,
    "--omg-sheen": reflection,
    "--omg-depth": depth,
    "--omg-grain": grain,
    "--omg-light": `${lightAngle}deg`,
    "--omg-filter": `url(#${filterId})`,
    ...style,
  } as CSSProperties;

  const rippleWeight = Math.max(0, Math.min(0.4, ripple));

  return (
    <div
      className={`omg ${className}`.trim()}
      style={cssVars}
      role={role}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
    >
      {refractionSource ? (
        <svg className="omg__defs" aria-hidden="true" focusable="false">
          <defs>
            <filter
              id={filterId}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              {/* Lens field: left→right in R, top→bottom in G. */}
              <feImage
                href={LENS_X}
                preserveAspectRatio="none"
                result="rampX"
              />
              <feImage
                href={LENS_Y}
                preserveAspectRatio="none"
                result="rampY"
              />
              <feBlend in="rampX" in2="rampY" mode="screen" result="lens" />

              {/* Slow organic turbulence, only a whisper of it. */}
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.009 0.013"
                numOctaves="2"
                seed={seed}
                stitchTiles="stitch"
                result="noise"
              />
              <feGaussianBlur
                in="noise"
                stdDeviation="3.2"
                result="softNoise"
              />

              {/* lens + ripple * (noise - 0.5), recentred so the centre stays clear */}
              <feComposite
                in="lens"
                in2="softNoise"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3={rippleWeight}
                k4={-rippleWeight / 2}
                result="field"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="field"
                scale={Math.max(0, refraction)}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      ) : null}

      {refractionSource ? (
        <div className="omg__source" aria-hidden="true">
          <div
            className={`omg__source-inner ${sourceClassName}`.trim()}
            style={sourceStyle}
          >
            {refractionSource}
          </div>
        </div>
      ) : null}

      <div className="omg__refract" aria-hidden="true" />
      <div className="omg__tint" aria-hidden="true" />
      <div className="omg__specular" aria-hidden="true" />
      <div className="omg__curve" aria-hidden="true" />
      <div className="omg__rim" aria-hidden="true" />
      <div className="omg__bevel" aria-hidden="true" />
      <div className="omg__cast" aria-hidden="true" />
      <div className="omg__grain" aria-hidden="true" />

      <div className={`omg__content ${contentClassName}`.trim()}>
        {children}
      </div>
    </div>
  );
}
