import math
import os
import struct
import wave

SAMPLE_RATE = 48000


def clamp(v: float) -> float:
    return max(-0.98, min(0.98, v))


def soft_sat(x: float) -> float:
    # Warm analog-like tanh saturation
    return math.tanh(x * 1.15)


def pseudo_noise(t: float, seed: float = 1.0) -> float:
    return (
        math.sin(t * 17321.3 * seed)
        + math.sin(t * 28943.7 * seed)
        + math.sin(t * 41203.1 * seed)
        + math.sin(t * 53911.9 * seed)
    ) * 0.25


def warm_saw(phase: float, harmonics: int = 7) -> float:
    # Band-limited warm analog sawtooth
    val = 0.0
    for k in range(1, harmonics + 1):
        val += math.sin(k * phase) / k
    return val * 0.55


def build_soundtrack(
    duration_sec: float,
    out_path: str,
    groove_start: float,
    drive_start: float,
    outro_start: float,
    impacts: list[float],
    risers: list[float],
    ui_clicks: list[float],
) -> None:
    n_samples = int(duration_sec * SAMPLE_RATE)
    left = [0.0] * n_samples
    right = [0.0] * n_samples

    # 120 BPM => 1 beat = 0.5s, 1 bar = 2.0s, 16th = 0.125s
    beat_dur = 0.5
    sixteenth = 0.125

    # Progression: D minor -> Bb major7 -> C6 -> A minor (futuristic Apple/tech score)
    chords = [
        (73.42, [146.83, 220.00, 261.63, 329.63]),  # Dm9
        (58.27, [116.54, 174.61, 220.00, 293.66]),  # BbMaj7
        (65.41, [130.81, 196.00, 246.94, 293.66]),  # Cmaj9/6
        (55.00, [110.00, 164.81, 220.00, 261.63]),  # Am7
    ]
    arp_pattern = [0, 1, 2, 3, 2, 1, 3, 2]

    # Simple stereo delay buffer for lush space (0.375s = dotted 8th at 120 BPM)
    delay_samples = int(0.375 * SAMPLE_RATE)
    del_l = [0.0] * n_samples
    del_r = [0.0] * n_samples

    for i in range(n_samples):
        t = i / SAMPLE_RATE

        # Master fade in/out
        env_master = 1.0
        if t < 1.2:
            env_master = t / 1.2
        elif t > duration_sec - 3.0:
            env_master = max(0.0, (duration_sec - t) / 3.0) ** 1.4

        bar_idx = int(t / 2.0)
        chord_root, chord_notes = chords[bar_idx % len(chords)]

        # 1. Wide Stereo Warm Pad (always present, swells gently)
        pad_gain = 0.20
        if t >= outro_start:
            pad_gain *= 0.85
        pad_l = 0.0
        pad_r = 0.0
        for idx_n, freq in enumerate(chord_notes):
            detune = 1.0 + (idx_n - 1.5) * 0.0022
            p_l = 2 * math.pi * freq * detune * t
            p_r = 2 * math.pi * freq * (2.0 - detune) * t
            pad_l += math.sin(p_l) + 0.3 * math.sin(2 * p_l)
            pad_r += math.sin(p_r) + 0.3 * math.sin(2 * p_r)
        pad_l *= pad_gain * 0.24
        pad_r *= pad_gain * 0.24

        # 2. Sub-Bass + Driving Synth Pulse
        sub_amp = 0.24 if t < groove_start else 0.30
        if t >= outro_start + 3.5:
            sub_amp *= 0.65
        sub = sub_amp * math.sin(2 * math.pi * chord_root * t)

        bass_pulse = 0.0
        if groove_start <= t < outro_start:
            step16 = int(t / sixteenth)
            st = t - step16 * sixteenth
            # Syncopated 16th/8th driving bassline during Acts 4-6
            active_step = (
                (step16 % 2 == 0)
                if t < drive_start
                else (step16 % 4 in (0, 2, 3))
            )
            if active_step:
                b_env = math.exp(-st * 13.0)
                harm = 5 if t >= drive_start else 3
                bass_pulse = (
                    0.18 * b_env * warm_saw(2 * math.pi * chord_root * 2.0 * t, harm)
                )

        # 3. Stereo Pluck Arpeggio (builds from groove_start -> outro_start)
        arp_l = 0.0
        arp_r = 0.0
        if groove_start - 2.0 <= t < outro_start + 1.5:
            step8 = int(t / (sixteenth * 2))
            st8 = t - step8 * (sixteenth * 2)
            note = chord_notes[arp_pattern[step8 % len(arp_pattern)]] * 2.0
            fade = min(1.0, max(0.0, (t - (groove_start - 2.0)) / 3.0))
            if t > outro_start:
                fade *= max(0.0, 1.0 - (t - outro_start) / 1.5)
            a_env = math.exp(-st8 * 11.0)
            sig = 0.14 * fade * a_env * (math.sin(2 * math.pi * note * t) + 0.25 * math.sin(4 * math.pi * note * t))
            pan = 0.5 + 0.35 * math.sin(step8 * 0.8)
            arp_l = sig * (1.0 - pan * 0.6)
            arp_r = sig * (0.4 + pan * 0.6)

        # 4. Studio Electronic Drums (tight punchy kick + crisp snare + shaker)
        drum_l = 0.0
        drum_r = 0.0
        if groove_start <= t < outro_start:
            beat_idx = int(t / beat_dur)
            bt = t - beat_idx * beat_dur

            # Punchy 4-on-floor kick
            if bt < 0.22:
                k_freq = 44.0 + 115.0 * math.exp(-bt * 34.0)
                k_env = math.exp(-bt * 13.0)
                kick = 0.38 * k_env * math.sin(2 * math.pi * k_freq * bt)
                drum_l += kick
                drum_r += kick

            # Tight studio clap/snare on beats 2 & 4 during drive phase
            if t >= drive_start and beat_idx % 2 == 1 and bt < 0.14:
                s_env = math.exp(-bt * 26.0)
                snare_tone = math.sin(2 * math.pi * 185.0 * bt) * math.exp(-bt * 32.0)
                snare_noise = pseudo_noise(t, 1.7)
                snare = (0.14 * snare_tone + 0.12 * snare_noise) * s_env
                drum_l += snare * 0.95
                drum_r += snare * 1.05

            # Subtle closed hi-hat / brushed shaker on 16ths
            step16 = int(t / sixteenth)
            st16 = t - step16 * sixteenth
            if st16 < 0.035:
                vel = 0.045 if step16 % 2 == 1 else 0.02
                if t >= drive_start:
                    vel *= 1.35
                hat = vel * math.exp(-st16 * 95.0) * pseudo_noise(t, 2.3)
                pan_h = 0.62 if step16 % 2 == 1 else 0.38
                drum_l += hat * pan_h
                drum_r += hat * (1.0 - pan_h)

        # 5. Sound Design: Cinematic Impacts, Transition Risers, Soft Tactile Clicks
        fx_l = 0.0
        fx_r = 0.0
        for imp in impacts:
            dt = t - imp
            if 0.0 <= dt < 1.2:
                imp_freq = 36.0 + 80.0 * math.exp(-dt * 12.0)
                boom = 0.42 * math.exp(-dt * 3.8) * math.sin(2 * math.pi * imp_freq * dt)
                air = 0.08 * math.exp(-dt * 9.0) * pseudo_noise(t, 3.1)
                fx_l += boom + air * 0.8
                fx_r += boom + air * 1.1

        for r_end in risers:
            dt = r_end - t
            if 0.0 < dt <= 0.85:
                p = 1.0 - (dt / 0.85)
                whoosh = (p ** 2.2) * 0.10 * pseudo_noise(t, 4.1)
                sweep = (p ** 2.0) * 0.07 * math.sin(2 * math.pi * (140.0 + p * 520.0) * t)
                fx_l += whoosh * (1.0 - p * 0.3) + sweep
                fx_r += whoosh * (0.7 + p * 0.3) + sweep

        for clk in ui_clicks:
            dt = t - clk
            if 0.0 <= dt < 0.04:
                # Warm muted tactile click (no harsh high beep)
                c_sig = 0.14 * math.exp(-dt * 120.0) * math.sin(2 * math.pi * 240.0 * dt)
                fx_l += c_sig
                fx_r += c_sig

        # Feedback ping-pong stereo delay on arp + fx
        del_l[i] = arp_l + fx_l * 0.35
        del_r[i] = arp_r + fx_r * 0.35
        wet_l = del_r[i - delay_samples] * 0.38 if i >= delay_samples else 0.0
        wet_r = del_l[i - delay_samples] * 0.38 if i >= delay_samples else 0.0

        mix_l = (pad_l + sub + bass_pulse + arp_l + drum_l + fx_l + wet_l) * env_master
        mix_r = (pad_r + sub + bass_pulse + arp_r + drum_r + fx_r + wet_r) * env_master

        left[i] = clamp(soft_sat(mix_l))
        right[i] = clamp(soft_sat(mix_r))

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, 'w') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        raw = bytearray()
        for l_s, r_s in zip(left, right):
            raw.extend(struct.pack('<hh', int(l_s * 32767), int(r_s * 32767)))
        wf.writeframes(bytes(raw))


if __name__ == '__main__':
    build_soundtrack(
        duration_sec=85.0,
        out_path='film_production/public/audio_main.wav',
        groove_start=8.0,
        drive_start=28.0,
        outro_start=72.0,
        impacts=[0.8, 8.0, 12.5, 28.0, 38.0, 45.0, 57.0, 75.5],
        risers=[8.0, 18.0, 28.0, 45.0, 57.0, 72.0],
        ui_clicks=[13.6, 18.4, 20.1, 21.8, 23.5, 25.2, 29.5, 31.2, 32.9, 34.6, 46.5, 50.0, 54.0, 62.5],
    )
    build_soundtrack(
        duration_sec=36.0,
        out_path='film_production/public/audio_teaser.wav',
        groove_start=4.0,
        drive_start=12.0,
        outro_start=29.0,
        impacts=[0.5, 4.0, 7.0, 12.0, 19.0, 24.0, 30.5],
        risers=[4.0, 12.0, 19.0, 24.0, 29.0],
        ui_clicks=[7.5, 13.5, 20.5, 25.5],
    )
    print('Generated stereo 48kHz audio_main.wav and audio_teaser.wav')
