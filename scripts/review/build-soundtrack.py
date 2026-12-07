#!/usr/bin/env python3
"""Synthesize the review soundtrack from captured interaction events."""

import json
import math
import random
import sys
import wave
from array import array

SAMPLE_RATE = 48000
MAX_AMPLITUDE = 32767
MASTER_GAIN = 0.65


def envelope(t, duration, attack=0.004, power=3.0):
    if t < attack:
        return t / attack
    return max(0.0, (1.0 - (t - attack) / max(0.001, duration - attack)) ** power)


def click_sound(rng):
    duration = 0.055
    samples = []
    for index in range(int(duration * SAMPLE_RATE)):
        t = index / SAMPLE_RATE
        env = envelope(t, duration, attack=0.0015, power=4)
        tone = math.sin(2 * math.pi * 1650 * t) * 0.42
        tone += math.sin(2 * math.pi * 920 * t) * 0.2
        noise = rng.uniform(-1, 1) * 0.22
        samples.append((tone + noise) * env * 0.5)
    return samples


def page_sound(rng):
    duration = 0.36
    samples = []
    low = 0.0
    for index in range(int(duration * SAMPLE_RATE)):
        t = index / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / duration)) ** 2
        noise = rng.uniform(-1, 1)
        low += (noise - low) * 0.12
        sweep = math.sin(2 * math.pi * (220 + 520 * (t / duration)) * t) * 0.12
        samples.append((low * 0.32 + sweep) * env * 0.36)
    return samples


def pop_sound(rng):
    duration = 0.13
    samples = []
    for index in range(int(duration * SAMPLE_RATE)):
        t = index / SAMPLE_RATE
        env = envelope(t, duration, attack=0.003, power=2.4)
        frequency = 620 - 300 * (t / duration)
        samples.append((math.sin(2 * math.pi * frequency * t) * 0.38 + rng.uniform(-1, 1) * 0.02) * env)
    return samples


def success_sound(rng):
    duration = 0.9
    notes = [(523.25, 0.0), (659.25, 0.09), (783.99, 0.18)]
    samples = [0.0] * int(duration * SAMPLE_RATE)
    for frequency, delay in notes:
        start = int(delay * SAMPLE_RATE)
        for index in range(int(0.55 * SAMPLE_RATE)):
            if start + index >= len(samples):
                break
            t = index / SAMPLE_RATE
            env = envelope(t, 0.55, attack=0.006, power=2.2)
            tone = math.sin(2 * math.pi * frequency * t) * 0.26
            tone += math.sin(2 * math.pi * frequency * 2 * t) * 0.08
            samples[start + index] += tone * env
    return samples


def slide_sound(rng):
    duration = 0.22
    samples = []
    low = 0.0
    for index in range(int(duration * SAMPLE_RATE)):
        t = index / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / duration)) ** 2
        noise = rng.uniform(-1, 1)
        low += (noise - low) * 0.08
        samples.append(low * env * 0.22)
    return samples


BUILDERS = {
    'click': click_sound,
    'page': page_sound,
    'pop': pop_sound,
    'success': success_sound,
    'slide': slide_sound,
}


def main():
    if len(sys.argv) != 4:
        raise SystemExit('usage: build-soundtrack.py events.json duration output.wav')

    events_path, duration_value, output_path = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    payload = json.load(open(events_path, encoding='utf-8'))
    events = payload.get('events', [])
    offset = float(payload.get('offset', 0.0))
    total_seconds = max(duration_value + 1.0, 1.0)
    total_samples = int(total_seconds * SAMPLE_RATE)
    buffer = array('h', [0]) * total_samples

    rng = random.Random(20261207)
    cache = {kind: builder(rng) for kind, builder in BUILDERS.items()}

    for event in events:
        kind = event.get('kind')
        samples = cache.get(kind)
        if not samples:
            continue
        start = int((float(event.get('time', 0)) + offset) * SAMPLE_RATE)
        if start < 0 or start >= total_samples:
            continue
        for index, value in enumerate(samples):
            position = start + index
            if position >= total_samples:
                break
            mixed = buffer[position] + int(value * MASTER_GAIN * MAX_AMPLITUDE)
            buffer[position] = max(-MAX_AMPLITUDE, min(MAX_AMPLITUDE, mixed))

    with wave.open(output_path, 'wb') as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SAMPLE_RATE)
        handle.writeframes(buffer.tobytes())

    print(f'Soundtrack: {len(events)} events, {total_seconds:.1f}s, {output_path}')


if __name__ == '__main__':
    main()
