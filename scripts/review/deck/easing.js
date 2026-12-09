'use strict';

/**
 * Named easing curves shared by the review deck and its keyframe engine.
 *
 * Every curve maps normalized progress [0, 1] to eased progress. Curves are pure
 * functions so the deck can seek to any point in time and produce identical
 * output on every render.
 */

const clamp01 = (value) => (value < 0 ? 0 : value > 1 ? 1 : value);

const CURVES = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inCubic: (t) => t * t * t,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  outQuint: (t) => 1 - Math.pow(1 - t, 5),
  inOutQuint: (t) => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutExpo: (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
  },
  outCirc: (t) => Math.sqrt(1 - Math.pow(t - 1, 2)),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outElastic: (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
};

/** Curves safe for editorial UI motion. `linear` is reserved for constant-speed travel. */
const EDITORIAL_CURVES = Object.freeze([
  'outQuad',
  'outCubic',
  'outQuart',
  'outQuint',
  'outExpo',
  'inOutCubic',
  'inOutQuint',
  'inOutExpo',
  'outCirc',
  'inOutSine',
  'outBack',
]);

function has(name) {
  return Object.prototype.hasOwnProperty.call(CURVES, name);
}

/**
 * Resolve a curve by name. Unknown names fail loudly so a typo never silently
 * degrades a shot into linear motion.
 */
function ease(name = 'outQuint', progress = 0) {
  const curve = CURVES[name];
  if (!curve) {
    throw new Error(`Unknown easing curve "${name}". Known: ${Object.keys(CURVES).join(', ')}`);
  }
  return curve(clamp01(progress));
}

function names() {
  return Object.keys(CURVES);
}

module.exports = { ease, has, names, clamp01, CURVES, EDITORIAL_CURVES };
