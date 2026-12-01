/* last.js — scene 7 of 7. "The palace, and all the time in the world."
 *
 * ART        underlay (the whole sky) + base (palace, gardens, terraces) + the fountain,
 *            the two wisteria hangings, the bushes and the flower bands.
 * AMBIENT    the sky drifts so slowly it reads as air, the wisteria rocks on its top
 *            hinges, and the fountain lives: quick white glints over the plume and the
 *            bowl, and the faintest breath of light on the water itself.
 * SIGNATURE  tap the fountain — it splashes. That is all it does, and it does it every
 *            single time: this is the end of the journey, not another gate.
 * FORWARD    NONE. There is nothing after this scene, so no transition is registered
 *            and ctx.complete() is never called. The only way out is the replay control,
 *            which walks the guest back to the very beginning.
 *
 * Owns exactly: this file + css/scenes/last.css.
 */

import * as kit from "../fx/kit.js?v=7";
import * as text from "../fx/text.js?v=4";

/* ------------------------------------------------------- design-space anchors */
/* the fountain layer is (33,1570) 634x206; these are read off the cutout itself */

const PLUME = { x: 252, y: 1556, w: 180, h: 108 }; /* the jet and the lotus bowl */
const SPLASH = { x: 120, y: 1548, w: 462, h: 200 }; /* + both side pools */
const JET = [338, 1584]; /* where the water leaves the bowl */
const HIT = { x: 0, y: 1530, w: 690, h: 256 };

const SKY_DX = 22;
const SKY_MS = 60000;
const BURST_MS = 1150;
const DROPS = 7;
const BURST_MAX = 3;

let state = null;

/* ---------------------------------------------------------------- ambient */

/* both hangings pivot where they are rooted: off the top corner they grow in from */
const WISTERIA = [
  { id: "wisteria-left", deg: 1.5, dur: 7200, origin: "18% 0%", phase: 0 },
  { id: "wisteria-right", deg: -1.5, dur: 8000, origin: "82% 0%", phase: 0.42 }
];

/**
 * The sky.
 *
 * A plain horizontal drift would pull the underlay's own edge into the frame — it is
 * exactly 1080 wide, with no slack. So the drift carries just enough scale to keep both
 * edges covered at full travel (1 + dx/540, plus a little), sampled as one full sine
 * cycle that starts and ends on identity. Sixty seconds end to end: air, not animation.
 */
function driftSky(ctx, fx) {
  const sky = ctx.el.querySelector(".layer--underlay");
  if (!sky) return;
  const slack = (SKY_DX / 540) * 1.15;
  const steps = 16;
  const frames = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const w = Math.sin(t * 2 * Math.PI);
    frames.push({
      offset: t,
      transform:
        "translate3d(" + (SKY_DX * w).toFixed(2) + "px,0,0) scale(" +
        (1 + slack * Math.abs(w)).toFixed(5) + ")"
    });
  }
  fx.play(sky, frames, { duration: SKY_MS, iterations: Infinity, easing: "linear" });
}

function startAmbient(ctx) {
  const fx = kit.use(ctx);

  driftSky(ctx, fx);

  WISTERIA.forEach(function (w) {
    fx.sway(ctx.layer(w.id), { deg: w.deg, dur: w.dur, origin: w.origin, phase: w.phase });
  });

  /* the water: quick small glints over the jet and the bowl rim... */
  fx.sparkleField(ctx.frame, {
    count: 16,
    region: PLUME,
    sizeRange: [4, 11],
    color: "rgba(255, 255, 255, 0.95)",
    dur: 1700,
    z: 200
  });

  /* ...and the faintest breath of light on the fountain itself */
  fx.glowPulse(ctx.layer("fountain"), { from: 0.965, to: 1, brightness: 1.05, dur: 4200, jitter: 0.25 });
}

/* ------------------------------------------------------------------ splash */

function rand(a, b) {
  return a + Math.random() * (b - a);
}

/** A handful of droplets thrown off the jet, each on its own little arc. */
function droplets(ctx, fx) {
  for (let i = 0; i < DROPS; i += 1) {
    const dot = document.createElement("span");
    dot.className = "lt-fx lt-drop";
    dot.style.setProperty("--x", JET[0] + "px");
    dot.style.setProperty("--y", JET[1] + "px");
    dot.style.setProperty("--s", rand(8, 16).toFixed(1) + "px");
    ctx.frame.appendChild(dot);

    const dx = rand(-130, 130);
    const peak = rand(42, 96);
    const drop = rand(70, 130);
    const steps = 8;
    const path = [];
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const y = -4 * peak * t * (1 - t) + drop * t * t;
      path.push({
        offset: t,
        transform: "translate3d(" + (dx * t).toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + (1 - 0.35 * t).toFixed(3) + ")",
        opacity: t < 0.12 ? t / 0.12 : t > 0.72 ? (1 - t) / 0.28 : 1
      });
    }
    fx
      .play(dot, path, {
        duration: Math.round(rand(620, 900)),
        delay: Math.round(rand(0, 130)),
        easing: "linear",
        fill: "backwards"
      })
      .then(function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
      });
  }
}

/** Tap the fountain: a dense burst of glints over the whole basin, plus the droplets.
 *  Repeatable for as long as the guest likes — nothing here advances anything. */
function splash(ctx, fx) {
  if (!state || !ctx.isActive()) return;

  /* three bursts at once is plenty of water; the oldest makes way */
  while (state.bursts.length >= BURST_MAX) {
    const old = state.bursts.shift();
    clearTimeout(old.timer);
    old.field.stop();
  }

  const field = fx.sparkleField(ctx.frame, {
    count: 38,
    region: SPLASH,
    sizeRange: [6, 18],
    color: "rgba(255, 255, 255, 0.98)",
    dur: 900,
    z: 210
  });
  const burst = { field: field, timer: 0 };
  burst.timer = setTimeout(function () {
    const i = state ? state.bursts.indexOf(burst) : -1;
    if (i >= 0) state.bursts.splice(i, 1);
    field.stop();
  }, BURST_MS);
  state.bursts.push(burst);

  if (!ctx.reducedMotion) droplets(ctx, fx);
}

/* ----------------------------------------------------------------- replay */

const SVG_NS = "http://www.w3.org/2000/svg";

/** A circular arrow, drawn as geometry: a 300-degree arc and a chevron head. */
function replayIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  ["M12 4.6 A7.4 7.4 0 1 1 5.59 8.3", "M8.9 1.9 L12 4.6 L8.9 7.3"].forEach(function (d) {
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  });
  return svg;
}

/* -------------------------------------------------------------- interaction */

function armFountain(ctx) {
  const fx = kit.use(ctx);

  /* the fountain cutout is wide and mostly transparent, so the splash gets its own
     target over the basin. No hint: this is the end of the road, not a gate. */
  const hit = document.createElement("button");
  hit.type = "button";
  hit.className = "lt-fx lt-splash";
  hit.setAttribute("aria-label", "Splash the fountain");
  hit.style.setProperty("--x", HIT.x + "px");
  hit.style.setProperty("--y", HIT.y + "px");
  hit.style.setProperty("--w", HIT.w + "px");
  hit.style.setProperty("--h", HIT.h + "px");
  ctx.frame.appendChild(hit);
  ctx.on(hit, "click", function () {
    splash(ctx, fx);
  });

  /* The one way out of the last page: back to the very first one.
     This is the only thing in the scene that is NOT artwork, so it is the only thing
     anchored to the device box rather than to the design frame — bottom-centre, above
     the dots rail, exactly like the nav chrome it sits beside. Placed in design px it
     would ride the frame's fit and collide with that rail on a squat viewport. */
  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "lt-fx lt-replay";
  replay.setAttribute("aria-label", "Replay");
  replay.appendChild(replayIcon());
  ctx.el.appendChild(replay);
  ctx.on(replay, "click", function () {
    ctx.stage.jump(0);
  });

  /* The studio colophon. Unlike the replay control this IS part of the composition, so
     it is anchored in design px and rides the frame's fit like the invitation copy.
     It sits in the band of clean paper between the family line (baseline 804) and the
     palace roofline (~970) — measured off qa/ref/last.png, which is flat there
     (stddev ~3.5) and busy from y 970 down.

     Not in data/textspec.json on purpose: that file is generated from the client's
     PSDs by tools/extract_text.py, and this credit is not in them, so a regeneration
     would silently drop it. It lives here instead, with the rest of the scene's own
     furniture. Opens in a new tab so a guest reading the invitation never loses it. */
  const credit = document.createElement("span");
  credit.className = "lt-fx lt-credit";
  credit.textContent = "Originally Created by Creative Concepts Invites";
  ctx.frame.appendChild(credit);

  /* let the palace land before offering to leave it */
  if (ctx.reducedMotion) {
    replay.classList.add("is-on");
    credit.classList.add("is-on");
  } else {
    state.reveal = setTimeout(function () {
      replay.classList.add("is-on");
      credit.classList.add("is-on");
    }, 900);
  }

  return function teardown() {
    clearTimeout(state.reveal);
    state.bursts.splice(0).forEach(function (b) {
      clearTimeout(b.timer);
      b.field.stop();
    });
    /* Both boxes: the replay control hangs off the scene box (ctx.el) because it is
       chrome, the credit off the frame (ctx.frame) because it is composition. Sweeping
       only one of them would leak the other on every revisit. */
    ctx.el.querySelectorAll(".lt-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    ctx.frame.querySelectorAll(".lt-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
  };
}

/* ------------------------------------------------------------------ module */
/* No `forward` and no transition driver: nothing follows this scene. ctx.complete() is
   never called here — the engine's `finish` event stays exactly as the engine defines
   it, and the journey ends where the guest decides it does. */

kit.defineScene("last", {
  enter: function (ctx) {
    /* the invitation copy, rebuilt from data/textspec.json on every entry */
    text.mount(ctx);
    state = { bursts: [], reveal: 0 };
    /* revisit: no droplet, splash or control may survive a previous visit */
    ctx.el.querySelectorAll(".lt-fx").forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    const sky = ctx.el.querySelector(".layer--underlay");
    if (sky) sky.style.removeProperty("transform");
  },

  armInteraction: armFountain,

  /* the entry cascade owns `transform` until it finishes, so the copy's reveal and
     the ambient loops both start at idle */
  idle: function (ctx) {
    text.reveal(ctx); /* before the ambient guards — the copy always shows */
    if (!state) return;
    startAmbient(ctx);
  }
});
