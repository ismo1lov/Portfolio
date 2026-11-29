import { useLayoutEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import GlassMaterial from "../components/glass/GlassMaterial";
import type { GlassMaterialProps } from "../components/glass/GlassMaterial";
import "./GlassLab.css";

type Config = {
  refraction: number;
  ripple: number;
  blur: number;
  rim: number;
  reflection: number;
  depth: number;
  grain: number;
  lightAngle: number;
  tint: string;
};

const DEFAULT_CONFIG: Config = {
  refraction: 30,
  ripple: 0.14,
  blur: 7,
  rim: 1,
  reflection: 0.62,
  depth: 0.7,
  grain: 0.05,
  lightAngle: 212,
  tint: "rgba(255, 255, 255, 0.07)",
};

const TINTS: Array<{ id: string; label: string; value: string }> = [
  { id: "clear", label: "Clear", value: "rgba(255, 255, 255, 0.05)" },
  { id: "warm", label: "Warm", value: "rgba(255, 238, 214, 0.09)" },
  { id: "cool", label: "Cool", value: "rgba(212, 231, 255, 0.09)" },
  { id: "acid", label: "Acid", value: "rgba(184, 242, 48, 0.08)" },
];

/** Optional shareable state: /glass?refraction=30&blur=7&tint=clear */
function readInitialConfig(): Config {
  const params = new URLSearchParams(window.location.search);
  const next = { ...DEFAULT_CONFIG };
  for (const control of CONTROLS) {
    const raw = params.get(control.key);
    if (raw === null) continue;
    const value = Number(raw);
    if (Number.isFinite(value)) {
      next[control.key] = Math.max(control.min, Math.min(control.max, value));
    }
  }
  const tint = TINTS.find(entry => entry.id === params.get("tint"));
  if (tint) next.tint = tint.value;
  return next;
}

const CONTROLS: Array<{
  key: keyof Pick<
    Config,
    | "refraction"
    | "ripple"
    | "blur"
    | "rim"
    | "reflection"
    | "depth"
    | "grain"
    | "lightAngle"
  >;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix?: string;
}> = [
  {
    key: "refraction",
    label: "Refraction",
    min: 0,
    max: 60,
    step: 1,
    suffix: "px",
  },
  { key: "ripple", label: "Ripple", min: 0, max: 0.4, step: 0.01 },
  { key: "blur", label: "Blur", min: 0, max: 24, step: 0.5, suffix: "px" },
  { key: "rim", label: "Rim light", min: 0, max: 1, step: 0.01 },
  { key: "reflection", label: "Reflection", min: 0, max: 1, step: 0.01 },
  { key: "depth", label: "Depth", min: 0, max: 1, step: 0.01 },
  { key: "grain", label: "Grain", min: 0, max: 0.18, step: 0.005 },
  {
    key: "lightAngle",
    label: "Light angle",
    min: 0,
    max: 360,
    step: 1,
    suffix: "°",
  },
];

function LensPattern() {
  return (
    <div className="lab-lens__pattern">
      <span className="lab-lens__word">REFRACT</span>
      <span className="lab-lens__lines" />
      <span className="lab-lens__disc" />
    </div>
  );
}

function materialProps(cfg: Config): GlassMaterialProps {
  return {
    tint: cfg.tint,
    blur: cfg.blur,
    refraction: cfg.refraction,
    ripple: cfg.ripple,
    rim: cfg.rim,
    reflection: cfg.reflection,
    depth: cfg.depth,
    grain: cfg.grain,
    lightAngle: cfg.lightAngle,
    saturate: 1.2,
    brightness: 1.02,
  };
}

function GlassCard({ cfg, seed = 7 }: { cfg: Config; seed?: number }) {
  return (
    <GlassMaterial
      {...materialProps(cfg)}
      seed={seed}
      radius={24}
      contentClassName="lab-card__inner"
    >
      <span className="lab-card__eyebrow">Optical sample</span>
      <h3 className="lab-card__title">Liquid glass</h3>
      <p className="lab-card__body">
        The rim bends light. The centre stays readable. Reflections follow the
        curvature.
      </p>
      <div className="lab-card__meta">
        <span>refraction · {cfg.refraction}px</span>
        <span>blur · {cfg.blur}px</span>
      </div>
    </GlassMaterial>
  );
}

function GlassPill({ cfg, seed = 11 }: { cfg: Config; seed?: number }) {
  return (
    <GlassMaterial
      {...materialProps(cfg)}
      seed={seed}
      radius={999}
      blur={Math.min(cfg.blur, 10)}
      refraction={Math.min(cfg.refraction, 22)}
      contentClassName="lab-pill__inner"
    >
      <span className="lab-pill__dot" />
      Available for work
    </GlassMaterial>
  );
}

function GlassCircle({ cfg }: { cfg: Config }) {
  return (
    <GlassMaterial
      {...materialProps(cfg)}
      seed={21}
      radius={999}
      refraction={Math.min(cfg.refraction, 18)}
      contentClassName="lab-circle__inner"
    >
      <ArrowUpRight size={18} />
    </GlassMaterial>
  );
}

function MiniNav({ cfg }: { cfg: Config }) {
  return (
    <GlassMaterial
      {...materialProps(cfg)}
      seed={31}
      radius={999}
      blur={Math.min(cfg.blur, 12)}
      refraction={Math.min(cfg.refraction, 26)}
      contentClassName="lab-nav__inner"
    >
      <span className="lab-nav__logo">&lt;ismo1lov&gt;</span>
      <span className="lab-nav__links">
        <i>Work</i>
        <i>About</i>
        <i>Contact</i>
      </span>
      <span className="lab-nav__cta">Let’s talk</span>
    </GlassMaterial>
  );
}

function Stage({
  variant,
  label,
  image,
  cfg,
}: {
  variant: "bright" | "dark" | "color" | "image";
  label: string;
  image?: string;
  cfg: Config;
}) {
  return (
    <figure className={`lab-stage lab-stage--${variant}`}>
      {image ? (
        <div
          className="lab-stage__photo"
          style={{ backgroundImage: `url(${image})` }}
          aria-hidden="true"
        />
      ) : null}
      <div className="lab-stage__plane" aria-hidden="true">
        <span className="lab-stage__word">OPTICAL</span>
        <span className="lab-stage__stripes" />
        <span className="lab-stage__ring" />
      </div>
      <span className="lab-stage__label">{label}</span>

      <div className="lab-stage__main">
        <GlassCard cfg={cfg} />
        <div className="lab-stage__stack">
          <GlassPill cfg={cfg} />
          <GlassCircle cfg={cfg} />
        </div>
      </div>

      <div className="lab-stage__nav">
        <MiniNav cfg={cfg} />
      </div>
    </figure>
  );
}

export default function GlassLab() {
  // The welcome overlay lives in index.html and is normally removed by Home.
  // Hide it here so it doesn't cover the lab, restore it when going back.
  useLayoutEffect(() => {
    const overlay = document.getElementById("welcome-screen");
    overlay?.classList.add("is-done");
    return () => overlay?.classList.remove("is-done");
  }, []);

  const [cfg, setCfg] = useState<Config>(readInitialConfig);
  const setNumber = (key: keyof Config, value: number) =>
    setCfg(prev => ({ ...prev, [key]: value }));

  return (
    <div className="lab">
      <header className="lab-header">
        <Link href="/" className="lab-back">
          <ArrowLeft size={15} /> Back to portfolio
        </Link>
        <div className="lab-heading">
          <span className="lab-kicker">Material lab · /glass</span>
          <h1 className="lab-title">
            True optical <em>glass</em>
          </h1>
          <p className="lab-lede">
            A reusable liquid-glass material built on an SVG displacement map,
            layered rim light and asymmetric specular reflections — not just a
            blur. Drag the controls, then inspect it over bright, dark,
            colourful and photographic backdrops.
          </p>
          <span className="lab-support is-on">
            <i />
            Live backdrop = blur · source-backed lens = real SVG refraction
          </span>
        </div>
      </header>

      <section className="lab-controls" aria-label="Glass material controls">
        <div className="lab-controls__head">
          <h2>Material controls</h2>
          <button type="button" onClick={() => setCfg(DEFAULT_CONFIG)}>
            Reset
          </button>
        </div>

        <div className="lab-controls__grid">
          {CONTROLS.map(control => (
            <label className="lab-range" key={control.key}>
              <span>
                {control.label}
                <b>
                  {Number(cfg[control.key]).toFixed(control.step < 0.1 ? 2 : 0)}
                  {control.suffix ?? ""}
                </b>
              </span>
              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={cfg[control.key]}
                onChange={event =>
                  setNumber(control.key, Number(event.target.value))
                }
              />
            </label>
          ))}
        </div>

        <div className="lab-tints">
          <span>Tint</span>
          <div>
            {TINTS.map(tint => (
              <button
                type="button"
                key={tint.id}
                className={cfg.tint === tint.value ? "is-active" : ""}
                onClick={() => setCfg(prev => ({ ...prev, tint: tint.value }))}
              >
                {tint.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="lab-stages" aria-label="Background tests">
        <Stage variant="bright" label="Bright / paper" cfg={cfg} />
        <Stage variant="dark" label="Dark / ink" cfg={cfg} />
        <Stage variant="color" label="Colour / mesh" cfg={cfg} />
        <Stage
          variant="image"
          label="Image / photograph"
          image="/projects-img/feyza.jpg"
          cfg={cfg}
        />
      </section>

      <section className="lab-section">
        <div className="lab-section__head">
          <h2>Real refraction — source-backed lens</h2>
          <p>
            A copy of the pattern behind each tile is displaced with{" "}
            <code>feDisplacementMap</code>. Watch the word and the stripes: the
            centre stays clear, the edges bend. The first tile has the lens
            switched off.
          </p>
        </div>
        <div className="lab-lens-grid">
          {[
            { label: "Blur only", override: { refraction: 0, ripple: 0 } },
            { label: "Optical lens", override: {} },
            {
              label: "Strong lens",
              override: { refraction: 58, ripple: 0.24 },
            },
          ].map((tile, index) => (
            <div className="lab-lens" key={tile.label}>
              <div className="lab-lens__backdrop" aria-hidden="true">
                <LensPattern />
              </div>
              <GlassMaterial
                {...materialProps({ ...cfg, ...tile.override })}
                seed={60 + index}
                radius={24}
                blur={Math.min(cfg.blur, 4)}
                className="lab-lens__glass"
                contentClassName="lab-lens__caption"
                refractionSource={<LensPattern />}
              >
                <span>{tile.label}</span>
              </GlassMaterial>
            </div>
          ))}
        </div>
      </section>

      <section className="lab-section lab-notes">
        <div className="lab-section__head">
          <h2>How the three optical properties are made</h2>
        </div>
        <div className="lab-notes__grid">
          <article>
            <h3>1 · Refraction</h3>
            <p>
              A per-instance SVG filter (<code>feImage</code> ramp +{" "}
              <code>feTurbulence</code> + <code>feDisplacementMap</code>) warps
              a duplicate of the backdrop passed through{" "}
              <code>refractionSource</code>. The ramp is a lens vector field: no
              offset in the centre, growing offset towards the edges, so the
              copy bends while the centre stays legible. Turbulence adds a slow
              organic ripple. Without a source, the live page backdrop is only
              blurred — we do not pretend that is refraction.
            </p>
          </article>
          <article>
            <h3>2 · Rim light</h3>
            <p>
              A conic gradient masked down to a 1.5px ring creates one hot
              highlight, a shadowed flank and a secondary glint. Inset bevel
              shadows add the light-catch on the top edge and the dark thickness
              line at the bottom. Both adapt to the <code>lightAngle</code>{" "}
              prop.
            </p>
          </article>
          <article>
            <h3>3 · Reflection</h3>
            <p>
              Two asymmetric radial highlights plus a long diagonal streak are
              screen-blended above the tint. Corner-sized radial arcs follow the
              curvature, brightest top-left and faint bottom-right. Grain
              prevents banding inside the gradients.
            </p>
          </article>
        </div>
      </section>

      <section className="lab-section lab-notes">
        <div className="lab-section__head">
          <h2>Honest limitations</h2>
        </div>
        <ul className="lab-limits">
          <li>
            <strong>Verified in Edge 158:</strong> SVG filter references inside{" "}
            <code>backdrop-filter</code> are ignored, so the default material
            uses blur + tint + rim + reflections only. Genuine bending requires{" "}
            <code>refractionSource</code> — a copy of the backdrop you render
            yourself and pass to the component.
          </li>
          <li>
            There is no CSS standard for sampling and displacing the live page
            backdrop. A WebGL implementation would need the page captured into a
            texture (extra dependency and cost), which is not appropriate for a
            small reusable UI material. Displacement is capped so text stays
            readable and edge sampling never tears.
          </li>
          <li>
            The backdrop filter is static and never animated: it is expensive to
            repaint. Hover states only change cheap opacity/transform layers.
          </li>
          <li>
            On very small elements the edge band becomes a larger share of the
            surface — cap <code>refraction</code> at ~18–22 for pills and
            circular buttons.
          </li>
        </ul>
      </section>

      <footer className="lab-footer">
        <code>{`<GlassMaterial radius={24} blur={7} refraction={30} ripple={0.14} rim={1} reflection={0.62} depth={0.7} tint="rgba(255,255,255,.07)" refractionSource={backdropCopy}>…</GlassMaterial>`}</code>
        <p>
          Files: <code>client/src/components/glass/GlassMaterial.tsx</code>,{" "}
          <code>glass.css</code>, <code>client/src/pages/GlassLab.tsx</code>,{" "}
          <code>GlassLab.css</code>. Nothing on the live page uses the material
          yet.
        </p>
      </footer>
    </div>
  );
}
