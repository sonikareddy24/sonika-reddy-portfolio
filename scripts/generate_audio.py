import math
import os
import struct
import wave

SAMPLE_RATE = 44100


def clamp(v: float) -> float:
    return max(-1.0, min(1.0, v))


def generate_track(duration_sec: float, out_path: str, cue_times: list[float]) -> None:
    num_samples = int(duration_sec * SAMPLE_RATE)
    samples = [0.0] * num_samples

    # Musical scale: D minor futuristic progression (D2 -> Bb1 -> C2 -> A1)
    chord_roots = [73.42, 58.27, 65.41, 55.00]  # D2, Bb1, C2, A1
    arp_offsets = [1.0, 1.5, 2.0, 2.378, 3.0, 2.378, 2.0, 1.5]

    bpm = 112.0
    beat_dur = 60.0 / bpm
    step_dur = beat_dur / 2.0  # 8th notes

    for i in range(num_samples):
        t = i / SAMPLE_RATE

        # Overall dynamic envelope: atmospheric intro (0-8s), build (8-72s), resolve (72-end)
        if t < 2.0:
            master_env = t / 2.0
        elif t > duration_sec - 3.5:
            master_env = max(0.0, (duration_sec - t) / 3.5)
        else:
            master_env = 1.0

        chord_idx = int(t / (beat_dur * 8)) % len(chord_roots)
        root = chord_roots[chord_idx]

        # 1. Warm Sub-Bass & Atmospheric Pad
        pad = (
            0.22 * math.sin(2 * math.pi * root * t)
            + 0.12 * math.sin(2 * math.pi * (root * 2.0) * t + 0.3 * math.sin(0.5 * t))
            + 0.08 * math.sin(2 * math.pi * (root * 3.0) * t)
        )
        # Slow filter-like swell
        pad *= 0.65 + 0.35 * math.sin(2 * math.pi * 0.12 * t)

        # 2. Modern Electronic Arpeggio (fades in after 5s, softens at outro)
        arp_amp = 0.0
        if 4.0 <= t <= duration_sec - 4.0:
            arp_amp = min(1.0, (t - 4.0) / 4.0) * 0.14
        step_idx = int(t / step_dur)
        step_t = t - step_idx * step_dur
        arp_freq = root * 2.0 * arp_offsets[step_idx % len(arp_offsets)]
        arp_env = math.exp(-step_t * 9.5)
        arp = arp_amp * arp_env * (
            0.7 * math.sin(2 * math.pi * arp_freq * t)
            + 0.3 * math.sin(2 * math.pi * arp_freq * 2.0 * t)
        )

        # 3. Electronic Percussion (kick + soft hat after 8s, drops out at outro)
        perc = 0.0
        if 8.0 <= t <= duration_sec - 6.0:
            beat_idx = int(t / beat_dur)
            beat_t = t - beat_idx * beat_dur

            # Kick on every beat
            if beat_t < 0.18:
                kick_freq = 48.0 + 95.0 * math.exp(-beat_t * 28.0)
                kick_env = math.exp(-beat_t * 14.0)
                perc += 0.30 * kick_env * math.sin(2 * math.pi * kick_freq * beat_t)

            # Crisp off-beat hi-hat / tick
            if step_idx % 2 == 1 and step_t < 0.045:
                # Deterministic pseudo-noise via high-freq sin sum
                hat_noise = (
                    math.sin(t * 18421.0) + math.sin(t * 27319.0) + math.sin(t * 34913.0)
                ) / 3.0
                perc += 0.05 * math.exp(-step_t * 75.0) * hat_noise

        # 4. Subtle Transition Sweeps & UI Interaction Ticks at cue_times
        sfx = 0.0
        for cue in cue_times:
            dt = t - cue
            if -0.45 <= dt <= 0.0:
                # Subtle rising sweep before transition
                p = (dt + 0.45) / 0.45
                sweep_freq = 180.0 + p * 640.0
                sfx += 0.06 * p * math.sin(2 * math.pi * sweep_freq * t)
            elif 0.0 <= dt <= 0.12:
                # Clean digital activation pulse
                sfx += 0.10 * math.exp(-dt * 28.0) * math.sin(2 * math.pi * 520.0 * dt)

        samples[i] = clamp((pad + arp + perc + sfx) * master_env * 0.82)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        raw = bytearray()
        for s in samples:
            raw.extend(struct.pack('<h', int(s * 32767)))
        wf.writeframes(bytes(raw))


if __name__ == '__main__':
    generate_track(
        85.0,
        'video_build/audio_primary.wav',
        cue_times=[0.5, 8.0, 18.0, 28.0, 35.0, 45.0, 58.0, 72.0],
    )
    generate_track(
        38.0,
        'video_build/audio_short.wav',
        cue_times=[0.4, 5.0, 12.0, 20.0, 27.0, 33.0],
    )
    print('Generated audio_primary.wav and audio_short.wav')
