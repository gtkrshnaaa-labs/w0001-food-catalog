'use strict';

const { ease } = require('./easing');

/**
 * Keyframe sampling for the review deck.
 *
 * A track is an ordered list of stops `{ t, v, ease }` where `t` is milliseconds
 * on the deck timeline and `v` is the value reached at that instant. Sampling is
 * pure: the same `ms` always yields the same value, which is what makes
 * frame-stepped capture deterministic.
 */

function normalizeStops(stops = []) {
  const sorted = [...stops].sort((a, b) => a.t - b.t);
  if (!sorted.length) throw new Error('A keyframe track needs at least one stop');
  return sorted;
}

/**
 * Sample a numeric track at an absolute time.
 *
 * Before the first stop the first value is held. After the last stop the last
 * value is held. Between two stops the value is interpolated with the easing
 * declared on the *destination* stop, which keeps each segment independently
 * authored.
 */
function sample(stops, ms, fallback = 0) {
  const track = normalizeStops(stops);
  if (track.length === 1) return track[0].v;
  if (ms <= track[0].t) return track[0].v;
  const last = track[track.length - 1];
  if (ms >= last.t) return last.v;

  for (let index = 1; index < track.length; index += 1) {
    const from = track[index - 1];
    const to = track[index];
    if (ms > to.t) continue;
    const span = to.t - from.t;
    if (span <= 0) return to.v;
    const progress = ease(to.ease || 'outQuint', (ms - from.t) / span);
    return from.v + (to.v - from.v) * progress;
  }
  return fallback;
}

/**
 * Sample a color track. Stops hold `[r, g, b]` or `[r, g, b, a]` arrays and are
 * blended channel-wise so fades never flash through unexpected hues.
 */
function sampleColor(stops, ms) {
  const track = normalizeStops(stops);
  const from = sampleChannels(track, ms);
  return `rgba(${Math.round(from[0])}, ${Math.round(from[1])}, ${Math.round(from[2])}, ${(from[3] ?? 1).toFixed(3)})`;
}

function sampleChannels(track, ms) {
  if (track.length === 1) return track[0].v;
  if (ms <= track[0].t) return track[0].v;
  const last = track[track.length - 1];
  if (ms >= last.t) return last.v;

  for (let index = 1; index < track.length; index += 1) {
    const from = track[index - 1];
    const to = track[index];
    if (ms > to.t) continue;
    const span = to.t - from.t;
    const progress = span <= 0 ? 1 : ease(to.ease || 'outQuint', (ms - from.t) / span);
    const a = from.v;
    const b = to.v;
    return a.map((value, channel) => value + ((b[channel] ?? 1) - value) * progress);
  }
  return last.v;
}

/**
 * Build a track from a start and end value with an optional interlude stop.
 */
function track(from, to, { start = 0, duration = 600, curve = 'outQuint', hold = 0 } = {}) {
  return [
    { t: start, v: from, ease: curve },
    { t: start + duration + hold, v: to, ease: curve },
  ];
}

/**
 * Shift every stop by a fixed delay. Used to stagger lists without duplicating
 * authored tracks.
 */
function delay(stops, offset) {
  return stops.map((stop) => ({ ...stop, t: stop.t + offset }));
}

/**
 * Compose a CSS transform string from individually animated channels so the
 * camera can translate, scale, and rotate in one pass.
 */
function transform({ x = 0, y = 0, scale = 1, rotate = 0, origin = '50% 50%' } = {}) {
  return `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) scale(${scale.toFixed(5)}) rotate(${rotate.toFixed(3)}deg)`;
}

function origin(value) {
  return value;
}

/** Clamp helper reused by scene code that needs bounded values. */
function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

module.exports = { sample, sampleColor, track, delay, transform, clamp, origin };
