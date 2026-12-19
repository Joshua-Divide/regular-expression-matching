"""
Generate high-definition studio narration for all 7 scenes using Kokoro-82M TTS.
Outputs 24kHz WAV files to RegularExpressionMatching/video/tts/scene_01.wav .. scene_07.wav
plus tts_manifest.json with exact measured durations.
"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline

OUT_DIR = Path(__file__).resolve().parent / "tts"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICE = "am_michael"
SPEED = 1.12
SAMPLE_RATE = 24000

SCENES = [
    (
        "01",
        "Scene01Hook",
        "Hook & Atomic x* Quantifier",
        (
            "Regular expression matching asks if a pattern covers an entire string. "
            "Dot matches any single character, while star repeats its preceding element zero or more times. "
            "Crucially, star never stands alone: c star and a star are atomic tokens. "
            "For a a b, c star takes zero copies, a star consumes two a's, and literal b finishes the full match."
        ),
    ),
    (
        "02",
        "Scene02GreedyFail",
        "Why Greedy Matching Fails",
        (
            "Why does greedy matching fail? "
            "On triple a against a star a, a greedy scan lets a star swallow all three characters, starving the final literal a. "
            "Instead, a star must yield one a back so the trailing literal matches. "
            "Therefore we must track both zero-skip and consume branches simultaneously."
        ),
    ),
    (
        "03",
        "Scene03RowZeroDP",
        "2D DP Matrix & Row-0 Star Cascade",
        (
            "In bottom-up DP, cell i j asks whether prefix s of length i matches pattern prefix j. "
            "Empty matches empty, so zero zero is true, while column zero is false for non-empty strings. "
            "Watch row zero closely: whenever pattern hits a star, taking zero copies inherits true from two columns left, cascading across c star and a star."
        ),
    ),
    (
        "04",
        "Scene04StarTransitions",
        "Kleene Star OR-Gate & Backtrack Path",
        (
            "Inside the matrix, every Kleene star evaluates a two-branch OR gate. "
            "At cell one four, Branch A drops a star by reading two columns left — false. "
            "Branch B confirms a matches a, then reads one row up — true. "
            "False or true yields true, and completing the grid traces a verified emerald path in m times n time."
        ),
    ),
    (
        "05",
        "Scene05Rolling1D",
        "1D Space-Optimized Rolling DP",
        (
            "Because row i only needs row i minus one and two steps left, we collapse the grid into one array of size n plus one. "
            "Temp saves the cell above before overwriting, while prev diag carries the diagonal forward. "
            "Always overwrite mismatches with false so stale trues never leak — shrinking memory into a single L1 cache line."
        ),
    ),
    (
        "06",
        "Scene06MemoVsNaive",
        "Top-Down Memoization vs Exponential Blowup",
        (
            "Without memoization, chained stars like four a stars ending in c trigger catastrophic backtracking, re-solving identical suffixes hundreds or millions of times. "
            "Caching every suffix pair in a primitive byte matrix turns repeated branches into O of one cache hits, cutting calls to at most m plus one by n plus one."
        ),
    ),
    (
        "07",
        "Scene07ThompsonNFA",
        "Thompson NFA Parallel Automaton",
        (
            "Finally, regex matching is equivalent to a Thompson NFA. "
            "Each star becomes a self-loop plus a free dashed epsilon bypass. "
            "Initial epsilon closure activates q zero, q one, and q two in parallel — mirroring row zero of DP. "
            "Consuming a, a, then b steps cleanly into accept state q three with zero backtracking."
        ),
    ),
]


def main():
    print(f"Loading Kokoro-82M pipeline (voice={VOICE}, speed={SPEED})...")
    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    manifest = []

    for num, scene_cls, title, text in SCENES:
        print(f"[{num}/07] Synthesizing {scene_cls}...")
        chunks = []
        for _, _, audio in pipeline(text, voice=VOICE, speed=SPEED, split_pattern=r"(?<=[.!?])\s+"):
            if audio is not None and len(audio) > 0:
                chunks.append(np.asarray(audio, dtype=np.float32))
                # Brief natural sentence breath (140ms silence)
                chunks.append(np.zeros(int(SAMPLE_RATE * 0.14), dtype=np.float32))
        if chunks:
            # Trim trailing sentence silence cleanly
            full = np.concatenate(chunks[:-1])
        else:
            full = np.zeros(SAMPLE_RATE, dtype=np.float32)

        # Normalize peak softly to -1.5 dBFS
        peak = float(np.max(np.abs(full))) if len(full) else 0.0
        if peak > 1e-6:
            full = full * (0.84 / peak)

        out_wav = OUT_DIR / f"scene_{num}.wav"
        sf.write(str(out_wav), full, SAMPLE_RATE, subtype="PCM_16")
        dur = len(full) / SAMPLE_RATE
        print(f"    -> {out_wav.name} ({dur:.2f}s)")
        manifest.append({
            "num": num,
            "scene": scene_cls,
            "title": title,
            "text": text,
            "wav": str(out_wav),
            "duration": round(dur, 3),
        })

    manifest_path = OUT_DIR / "tts_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("All 7 Kokoro TTS tracks synthesized! Total speech:", round(sum(m["duration"] for m in manifest), 2), "s")


if __name__ == "__main__":
    main()
