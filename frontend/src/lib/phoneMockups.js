import React from "react";

/**
 * Phone mockup layouts grouped by camera bump shape.
 * Each layout is rendered as a positioned overlay on top of the user's design.
 * Positions/sizes are expressed in % relative to the case body container.
 */

const LAYOUTS = {
  // ---------- APPLE ----------
  "iphone-pro": {
    label: "iPhone Pro (3-cam + LiDAR)",
    bumps: [
      {
        position: { top: "4%", left: "6%" },
        size: { w: "32%", h: "22%" },
        radius: "18%",
        lenses: [
          { x: "30%", y: "28%", r: "13%" },
          { x: "70%", y: "28%", r: "13%" },
          { x: "30%", y: "70%", r: "13%" },
        ],
        extras: [
          { type: "lens-small", x: "70%", y: "70%", r: "9%" }, // LiDAR
          { type: "flash", x: "85%", y: "85%", r: "5%" },
        ],
      },
    ],
  },
  "iphone-base-dual": {
    label: "iPhone Standard (dual diagonal)",
    bumps: [
      {
        position: { top: "4%", left: "6%" },
        size: { w: "26%", h: "22%" },
        radius: "22%",
        lenses: [
          { x: "32%", y: "32%", r: "16%" },
          { x: "70%", y: "70%", r: "16%" },
        ],
        extras: [{ type: "flash", x: "82%", y: "32%", r: "5%" }],
      },
    ],
  },
  "iphone-classic": {
    label: "iPhone X/XR/XS/11/SE",
    bumps: [
      {
        position: { top: "4%", left: "6%" },
        size: { w: "24%", h: "22%" },
        radius: "22%",
        lenses: [
          { x: "50%", y: "28%", r: "16%" },
          { x: "30%", y: "70%", r: "14%" },
          { x: "75%", y: "70%", r: "11%" },
        ],
        extras: [],
      },
    ],
  },

  // ---------- SAMSUNG ----------
  "samsung-s-old": {
    label: "Galaxy S20-S21 (rect bump)",
    bumps: [
      {
        position: { top: "3%", left: "5%" },
        size: { w: "32%", h: "13%" },
        radius: "15%",
        lenses: [
          { x: "20%", y: "50%", r: "28%" },
          { x: "50%", y: "50%", r: "28%" },
          { x: "78%", y: "50%", r: "22%" },
        ],
        extras: [{ type: "flash", x: "92%", y: "50%", r: "8%" }],
      },
    ],
  },
  "samsung-s-modern": {
    label: "Galaxy S22-S25 (floating lenses)",
    bumps: [],
    floatingLenses: [
      { x: "12%", y: "6%", r: "4.5%" },
      { x: "12%", y: "16%", r: "4.5%" },
      { x: "12%", y: "26%", r: "3.8%" },
    ],
  },
  "samsung-a": {
    label: "Galaxy A/M (3 vertical lenses)",
    bumps: [],
    floatingLenses: [
      { x: "12%", y: "5%", r: "4.5%" },
      { x: "12%", y: "14%", r: "4%" },
      { x: "12%", y: "22%", r: "3.5%" },
    ],
  },
  "samsung-note": {
    label: "Galaxy Note 20",
    bumps: [
      {
        position: { top: "3%", left: "5%" },
        size: { w: "34%", h: "14%" },
        radius: "12%",
        lenses: [
          { x: "18%", y: "50%", r: "28%" },
          { x: "42%", y: "50%", r: "28%" },
          { x: "66%", y: "50%", r: "28%" },
        ],
        extras: [{ type: "flash", x: "88%", y: "50%", r: "10%" }],
      },
    ],
  },
  "samsung-fold": {
    label: "Galaxy Z Fold",
    foldLine: "vertical",
    bumps: [
      {
        position: { top: "4%", left: "4%" },
        size: { w: "18%", h: "22%" },
        radius: "20%",
        lenses: [
          { x: "50%", y: "22%", r: "18%" },
          { x: "50%", y: "50%", r: "18%" },
          { x: "50%", y: "78%", r: "18%" },
        ],
        extras: [],
      },
    ],
  },
  "samsung-flip": {
    label: "Galaxy Z Flip",
    foldLine: "horizontal",
    bumps: [
      {
        position: { top: "2%", left: "10%" },
        size: { w: "62%", h: "7%" },
        radius: "50%",
        lenses: [
          { x: "18%", y: "50%", r: "32%" },
          { x: "52%", y: "50%", r: "32%" },
        ],
        extras: [{ type: "flash", x: "82%", y: "50%", r: "20%" }],
      },
    ],
  },

  // ---------- XIAOMI ----------
  "xiaomi-square": {
    label: "Xiaomi/Mi Premium",
    bumps: [
      {
        position: { top: "3%", left: "5%" },
        size: { w: "32%", h: "24%" },
        radius: "14%",
        lenses: [
          { x: "30%", y: "28%", r: "16%" },
          { x: "70%", y: "28%", r: "11%" },
          { x: "30%", y: "70%", r: "14%" },
        ],
        extras: [{ type: "lens-small", x: "70%", y: "70%", r: "8%" }],
      },
    ],
  },
  "xiaomi-budget": {
    label: "Redmi (vertical bump)",
    bumps: [
      {
        position: { top: "3%", left: "6%" },
        size: { w: "22%", h: "24%" },
        radius: "18%",
        lenses: [
          { x: "50%", y: "22%", r: "18%" },
          { x: "50%", y: "55%", r: "14%" },
        ],
        extras: [{ type: "lens-small", x: "50%", y: "82%", r: "8%" }],
      },
    ],
  },
  "xiaomi-poco-x": {
    label: "Poco X/F",
    bumps: [
      {
        position: { top: "3%", left: "5%" },
        size: { w: "30%", h: "13%" },
        radius: "12%",
        lenses: [
          { x: "20%", y: "50%", r: "30%" },
          { x: "50%", y: "50%", r: "26%" },
          { x: "80%", y: "50%", r: "18%" },
        ],
        extras: [],
      },
    ],
  },

  // ---------- OPPO ----------
  "oppo-reno-find": {
    label: "Oppo Reno / Find X",
    bumps: [
      {
        position: { top: "4%", left: "22%" },
        size: { w: "36%", h: "26%" },
        radius: "50%",
        lenses: [
          { x: "32%", y: "32%", r: "14%" },
          { x: "68%", y: "32%", r: "14%" },
          { x: "50%", y: "70%", r: "14%" },
        ],
        extras: [],
      },
    ],
  },
  "oppo-a": {
    label: "Oppo A/F basic",
    bumps: [
      {
        position: { top: "3%", left: "6%" },
        size: { w: "22%", h: "22%" },
        radius: "20%",
        lenses: [
          { x: "50%", y: "25%", r: "18%" },
          { x: "50%", y: "60%", r: "14%" },
        ],
        extras: [{ type: "flash", x: "50%", y: "85%", r: "6%" }],
      },
    ],
  },

  // ---------- VIVO ----------
  "vivo-x": {
    label: "Vivo X (large round bump)",
    bumps: [
      {
        position: { top: "3%", left: "18%" },
        size: { w: "44%", h: "26%" },
        radius: "18%",
        lenses: [
          { x: "30%", y: "32%", r: "15%" },
          { x: "70%", y: "32%", r: "15%" },
          { x: "50%", y: "72%", r: "12%" },
        ],
        extras: [{ type: "flash", x: "85%", y: "75%", r: "5%" }],
      },
    ],
  },
  "vivo-yviqoo": {
    label: "Vivo Y/V/iQOO",
    bumps: [
      {
        position: { top: "3%", left: "6%" },
        size: { w: "24%", h: "22%" },
        radius: "20%",
        lenses: [
          { x: "50%", y: "28%", r: "18%" },
          { x: "50%", y: "70%", r: "14%" },
        ],
        extras: [{ type: "flash", x: "85%", y: "28%", r: "6%" }],
      },
    ],
  },
};

const FALLBACK = "iphone-base-dual";

export function getLayoutKeyForModel(model = "") {
  const m = model.toString();

  // Apple
  if (/^iPhone (X|XR|XS|XS Max|11)(\s*(Pro|Pro Max))?$/.test(m)) return "iphone-classic";
  if (/^iPhone SE/.test(m)) return "iphone-classic";
  if (/^iPhone (12|13|14|15|16)( Pro Max| Pro)$/.test(m)) return "iphone-pro";
  if (/^iPhone (12|13|14|15|16)( Mini| Plus)?$/.test(m)) return "iphone-base-dual";

  // Samsung
  if (/^Galaxy S2[01]/.test(m)) return "samsung-s-old";
  if (/^Galaxy S(22|23|24|25)/.test(m)) return "samsung-s-modern";
  if (/^Galaxy Note 20/.test(m)) return "samsung-note";
  if (/^Galaxy Z Fold/.test(m)) return "samsung-fold";
  if (/^Galaxy Z Flip/.test(m)) return "samsung-flip";
  if (/^Galaxy [AM]/.test(m)) return "samsung-a";

  // Xiaomi
  if (/^Xiaomi (1[1-4])/.test(m)) return "xiaomi-square";
  if (/^Redmi Note .* Pro/.test(m)) return "xiaomi-square";
  if (/^Redmi/.test(m)) return "xiaomi-budget";
  if (/^Poco [XF]/.test(m)) return "xiaomi-poco-x";
  if (/^Poco M/.test(m)) return "xiaomi-budget";

  // Oppo
  if (/^Find X/.test(m)) return "oppo-reno-find";
  if (/^Reno/.test(m)) return "oppo-reno-find";
  if (/^A\d+$/.test(m)) return "oppo-a";
  if (/^F\d+$/.test(m)) return "oppo-a";

  // Vivo
  if (/^X\d+/.test(m)) return "vivo-x";
  if (/^iQOO/.test(m)) return "vivo-yviqoo";
  if (/^[YV]\d+/.test(m)) return "vivo-yviqoo";

  return FALLBACK;
}

export function getLayoutLabel(model) {
  const key = getLayoutKeyForModel(model);
  return LAYOUTS[key]?.label || "Generic";
}

const Lens = ({ x, y, r, isSmall }) => (
  <div
    aria-hidden
    className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
    style={{
      left: x,
      top: y,
      width: `calc(${r} * 2)`,
      height: `calc(${r} * 2)`,
      background:
        "radial-gradient(circle at 35% 35%, #1e293b 0%, #0a0a14 60%, #000 100%)",
      boxShadow:
        "inset 0 0 0 2px rgba(255,255,255,0.12), inset 0 0 8px rgba(0,0,0,0.7), 0 1px 2px rgba(0,0,0,0.4)",
    }}
  >
    {!isSmall && (
      <div
        className="absolute rounded-full"
        style={{
          inset: "22%",
          background:
            "radial-gradient(circle at 30% 30%, rgba(135,206,235,0.5), rgba(0,0,128,0.4) 50%, #000 90%)",
        }}
      />
    )}
  </div>
);

const Flash = ({ x, y, r }) => (
  <div
    aria-hidden
    className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
    style={{
      left: x,
      top: y,
      width: `calc(${r} * 2)`,
      height: `calc(${r} * 2)`,
      background: "radial-gradient(circle, #fef3c7 0%, #fbbf24 40%, #92400e 100%)",
      boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.4)",
    }}
  />
);

export const PhoneMockup = ({ model }) => {
  const key = getLayoutKeyForModel(model);
  const layout = LAYOUTS[key] || LAYOUTS[FALLBACK];

  return (
    <>
      {/* Fold line */}
      {layout.foldLine === "vertical" && (
        <div
          aria-hidden
          className="absolute top-0 bottom-0 left-1/2 w-px bg-[#0A0F1A]/25 pointer-events-none"
        />
      )}
      {layout.foldLine === "horizontal" && (
        <div
          aria-hidden
          className="absolute left-0 right-0 top-1/2 h-px bg-[#0A0F1A]/25 pointer-events-none"
        />
      )}

      {/* Camera bumps */}
      {layout.bumps?.map((bump, i) => (
        <div
          key={`bump-${i}`}
          aria-hidden
          className="absolute pointer-events-none"
          style={{
            top: bump.position.top,
            left: bump.position.left,
            width: bump.size.w,
            height: bump.size.h,
            background:
              "linear-gradient(135deg, rgba(15,15,25,0.55), rgba(40,40,60,0.45))",
            borderRadius: bump.radius,
            boxShadow:
              "0 4px 12px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.12), inset 0 -2px 6px rgba(0,0,0,0.3)",
            backdropFilter: "blur(2px)",
          }}
        >
          {bump.lenses?.map((lens, j) => (
            <Lens key={`l-${j}`} {...lens} />
          ))}
          {bump.extras?.map((extra, j) => {
            if (extra.type === "flash") return <Flash key={`e-${j}`} {...extra} />;
            return <Lens key={`e-${j}`} {...extra} isSmall />;
          })}
        </div>
      ))}

      {/* Floating lenses (no bump) */}
      {layout.floatingLenses?.map((lens, i) => (
        <Lens key={`fl-${i}`} {...lens} />
      ))}
    </>
  );
};
