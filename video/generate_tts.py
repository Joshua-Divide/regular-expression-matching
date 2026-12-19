"""
Kokoro-82M TTS + Beat-Synced 30fps Timeline & Subtitles (VTT + SRT)
for the 10-Act Warm Slate Atelier Motion Cinema Remotion Explainer — LC 10.

10 Continuously Morphing Acts covering:
  1. The Problem & Simple Cases
  2. Atomic x* & Why Greedy Fails
  3. Subtle Examples: Interleaved Stars, Zero-Yield & Wildcard Bridges (NEW)
  4. Edge-Case Traps: Post-EOF Stars, Suffix/Min-Length & Mississippi (NEW)
  5. Method 1 — Naive Recursion Tree
  6. Method 2 — Top-Down byte[][] Memo
  7. Method 3 — Bottom-Up 2D DP
  8. Method 4 — 1D Space-Optimized DP
  9. Method 5 — Thompson NFA Automaton
 10. All 5 Methods Compared
"""

from __future__ import annotations

import json
import os
import warnings
from pathlib import Path

import numpy as np
import soundfile as sf

warnings.filterwarnings("ignore")

ROOT = Path(__file__).resolve().parent
REMOTION_DIR = ROOT / "remotion"
AUDIO_OUT_DIR = REMOTION_DIR / "public" / "audio"
TIMELINE_JSON = REMOTION_DIR / "src" / "timeline.json"
CHAPTERS_JSON = ROOT / "chapters.json"
SUBTITLES_VTT = ROOT / "subtitles.vtt"
SUBTITLES_SRT = ROOT / "subtitles.srt"

SR = 24_000
FPS = 30
VOICE = "am_michael"
SPEED = 1.15

LEAD_SILENCE_S = 0.25
BEAT_GAP_S = 0.30
END_TAIL_S = 0.55

ACTS = [
    {
        "id": "act01",
        "title": "The Problem & Simple Cases",
        "desc": "Full-string anchoring, dot wildcards, and basic Kleene star expansion.",
        "beats": [
            {
                "spoken": (
                    "Regular Expression Matching asks one deceptive question: given a text string s and a pattern p "
                    "containing dots and Kleene stars, can p generate the entire string s from start to finish?"
                ),
                "caption": "Goal: Does pattern p generate the ENTIRE string s from start to finish?",
            },
            {
                "spoken": (
                    "Start with the simplest traps. Pattern a does not match a a, because regular expression matching "
                    "is anchored to the whole string — partial matches fail immediately."
                ),
                "caption": "Full-string anchoring: \"aa\" vs \"a\" → FALSE (leftover 'a' cannot be ignored).",
            },
            {
                "spoken": (
                    "Add a Kleene star: a star means zero, one, two, or more copies of a, so expanding it twice "
                    "covers a a cleanly. And dot star repeats any single character independently — matching a, then b."
                ),
                "caption": "\"aa\" vs \"a*\" → TRUE (2 copies)  ·  \"ab\" vs \".*\" → TRUE (independent dots).",
            },
        ],
    },
    {
        "id": "act02",
        "title": "Atomic x* & Why Greedy Fails",
        "desc": "Fusing x* into indivisible atoms, greedy yield-back, empty Row 0, and backtrack traps.",
        "beats": [
            {
                "spoken": (
                    "Here is the single insight that unlocks every solution: a star never stands alone. "
                    "It fuses permanently with the character before it into one indivisible atom — so c star a star b "
                    "is really just three tokens."
                ),
                "caption": "Key Insight: A star fuses with its preceding char — \"c*a*b\" is 3 atomic tokens.",
            },
            {
                "spoken": (
                    "So why not just use a simple greedy loop? Watch what happens on a a a against a star a. "
                    "If a star greedily eats all three a's, the final literal a hits a wall. To match, a star must yield one a back."
                ),
                "caption": "Why Greedy Fails: \"aaa\" vs \"a*a\" — a* must yield one 'a' back for the trailing 'a'.",
            },
            {
                "spoken": (
                    "Now add empty-string cascades like b against a star c star b, where both leading stars collapse to zero copies, "
                    "plus repeated stars like a star a star a star c — you cannot decide locally how many copies to take. "
                    "Before jumping into algorithms, let us sharpen our intuition on seven classic examples and edge-case traps."
                ),
                "caption": "Empty cascades (\"b\" vs \"a*c*b\") & repeated stars prove local greedy decisions fail.",
            },
        ],
    },
    {
        "id": "act03_examples",
        "title": "Subtle Examples & Multi-Star Bridges",
        "desc": "Interleaved stars (aaca), full zero-copy yield-back (aa/a*aa), dot-star yield (bbbba), and dual anchors.",
        "beats": [
            {
                "spoken": (
                    "Look at this famous submission trap: a a c a against a, b star, a star, c star, a. "
                    "At first glance b star looks broken, yet b star simply vanishes for zero copies, a star takes one a, "
                    "c star takes one c, and the trailing literal a locks in true!"
                ),
                "caption": "Interleaved Stars: \"aaca\" vs \"ab*a*c*a\" → TRUE (b* = 0×, a* = 1×, c* = 1×, literal 'a').",
            },
            {
                "spoken": (
                    "Now push yield-back to its extreme: a a against a star a a. "
                    "Even though a star could match both a's, it must yield every single copy and take zero, "
                    "so the two mandatory trailing literals survive. Same story on b b b b a against dot star a star a: "
                    "dot star eats four b's, a star takes zero, and the final literal a finishes cleanly."
                ),
                "caption": "Full Zero-Yield: \"aa\" vs \"a*aa\" (a* = 0×) · \"bbbba\" vs \".*a*a\" (.* = \"bbbb\", a* = 0×).",
            },
            {
                "spoken": (
                    "What about multiple wildcards or overlapping paths? In a b c d e against a dot star c dot star e, "
                    "the middle literal c acts as a bridge splitting the two wildcards cleanly. "
                    "And in a b b c against a dot star b star c, two completely valid decompositions exist — "
                    "our algorithms will merge duplicate paths into one clean boolean state."
                ),
                "caption": "Wildcard Bridges & Dual Paths: \"abcde\" vs \"a.*c.*e\" · \"abbc\" vs \"a.*b*c\" (2 valid paths!).",
            },
        ],
    },
    {
        "id": "act04_edgecases",
        "title": "Tricky Edge Cases & Submission Traps",
        "desc": "Chained post-EOF stars (a/ab*c*), dot-star suffix trap, min-length dots, and Mississippi FALSE↔TRUE.",
        "beats": [
            {
                "spoken": (
                    "Now watch four edge cases that break almost every first attempt. "
                    "First, chained post-EOF stars: a against a b star c star. "
                    "Even after input string s has completely ended, both b star and c star must still cascade to zero copies to return true!"
                ),
                "caption": "Post-EOF Trap: \"a\" vs \"ab*c*\" → TRUE (trailing b* and c* both skip 0× after s ends!).",
            },
            {
                "spoken": (
                    "Second, the dot-star suffix trap: a b against dot star c returns false because dot star cannot erase a mandatory literal c. "
                    "Third, the minimum-length dot trap: a against dot star dot dot a star returns false — "
                    "no matter how many stars surround them, two unstarred dots strictly demand at least two characters."
                ),
                "caption": "Mandatory Anchors: \"ab\" vs \".*c\" → FALSE · \"a\" vs \".*..a*\" → FALSE (requires |s| ≥ 2).",
            },
            {
                "spoken": (
                    "Finally, the legendary Mississippi trap! Against m i s star i s star p star dot, every path dies right after m i s s i s s "
                    "because one literal i is missing before p star. Restore that single i, and the exact same match flips from false to true! "
                    "Now let us build all five algorithms that solve every one of these edge cases cleanly."
                ),
                "caption": "Mississippi Flip: \"mis*is*p*.\" → FALSE (missing 'i')  vs  \"mis*is*ip*.\" → TRUE!",
            },
        ],
    },
    {
        "id": "act03",
        "title": "Method 1: Naive Recursion Tree",
        "desc": "Our first exact algorithm — and why overlapping subtrees explode to O(2^(m+n)).",
        "beats": [
            {
                "spoken": (
                    "Our first exact algorithm is clean top-down recursion: let d f s of i and j test whether suffix s from i "
                    "matches suffix p from j. Whenever the next character p of j plus one is a star, we branch in two directions."
                ),
                "caption": "Method 1 (Naive Recursion): When p[j + 1] = '*', branch into 0× skip (j + 2) or 1+× eat (i + 1).",
            },
            {
                "spoken": (
                    "Left skips the star atom completely by jumping j plus two. Right consumes one matching character by advancing i plus one "
                    "while staying on the star. That handles every greedy yield-back and empty cascade with mathematical perfection."
                ),
                "caption": "Both choices explore every split — solving greedy yield-back & empty traps exactly.",
            },
            {
                "spoken": (
                    "So why stop here? Watch what happens as the tree grows on repeated stars. "
                    "Different branches land on the exact same state — one two, one four, two two — over and over again. "
                    "Even though only ninety unique i j pairs exist, naive recursion explodes to eight hundred twenty four calls!"
                ),
                "caption": "The Bottleneck: Only 90 unique (i, j) pairs exist, yet naive DFS explodes to 824 calls → O(2^(m+n)).",
            },
        ],
    },
    {
        "id": "act04",
        "title": "Method 2: Top-Down byte[][] Memo",
        "desc": "Does caching improve it? Collapsing 824 calls into 61 with zero-boxing byte[][].",
        "beats": [
            {
                "spoken": (
                    "Why recompute the exact same suffix twice? Keep the same recursion tree, but attach a tiny primitive byte cache "
                    "memo of i and j: zero means unseen, plus one means true, minus one means false."
                ),
                "caption": "Why Memoize? Store each solved (i, j) once in byte[][] memo (0 = unseen, +1 = T, -1 = F).",
            },
            {
                "spoken": (
                    "Watch the transformation the instant recursion reaches state one two a second time. "
                    "Instead of re-exploring, it pulls the answer from memo in constant time — and the entire duplicate subtree collapses to nothing!"
                ),
                "caption": "O(1) Cache Hit: Reusing memo[1][2] prunes the entire duplicate subtree instantly.",
            },
            {
                "spoken": (
                    "Does this actually improve performance? Dramatically. Time drops from exponential to O of m times n: "
                    "eight hundred twenty four calls shrink to sixty one — a ninety two percent reduction! "
                    "Even better, forward lookahead skips star columns completely, leaving sixty percent of cells untouched. "
                    "And primitive byte arrays avoid Java object boxing."
                ),
                "caption": "Massive Improvement: O(2^(m+n)) → O(m·n) · 824 → 61 calls (−92.6%) · 60% of table skipped!",
            },
        ],
    },
    {
        "id": "act05",
        "title": "Method 3: Bottom-Up 2D DP",
        "desc": "Eliminating recursion overhead with a clean iterative prefix matrix and exact arrows.",
        "beats": [
            {
                "spoken": (
                    "Memoization fixed our asymptotic time, so why write Bottom-Up 2D Dynamic Programming? "
                    "Because eliminating recursion removes call-stack frames, makes memory access strictly sequential, "
                    "and lets us see every prefix match in one clean table: d p of i and j."
                ),
                "caption": "Why Bottom-Up 2D DP? Removes recursion stack overhead & builds prefixes in sequential memory order.",
            },
            {
                "spoken": (
                    "Start at the anchor d p of zero zero equals true — empty matches empty. "
                    "Across Row zero, every star at p of j minus one copies directly from two columns left, "
                    "propagating true across c star and a star so both can vanish for zero copies."
                ),
                "caption": "Row 0 Cascade: dp[0][0] = TRUE, then dp[0][j] = dp[0][j - 2] hops across c* and a*.",
            },
            {
                "spoken": (
                    "Now sweep row by row. For a literal or dot, look diagonally up-left to d p of i minus one, j minus one. "
                    "For a star, build an OR-gate: either skip two columns left, or match the current character and look straight up to d p of i minus one, j."
                ),
                "caption": "Star OR-Gate: dp[i][j] = dp[i][j - 2] (0× skip)  ∨  (match ∧ dp[i - 1][j]) (1+× eat).",
            },
            {
                "spoken": (
                    "When the sweep reaches the bottom-right corner d p of three five, we get true — and following the solid arrows backward "
                    "reconstructs the exact winning derivation from end to start. "
                    "Now pause and stare at those arrows: when computing Row three, did we ever touch Row zero or Row one?"
                ),
                "caption": "Notice the arrows: Row i ONLY reads Row i - 1 and Row i — earlier rows are never needed again!",
            },
        ],
    },
    {
        "id": "act06",
        "title": "Method 4: 1D Space-Optimized DP",
        "desc": "Why folding the 2D table into a single L1-cache row improves space to O(n).",
        "beats": [
            {
                "spoken": (
                    "No! Every transition only looks at the previous row and the current row. "
                    "So we can fold the entire 2D matrix away into a single one-dimensional boolean array d p of size n plus one, "
                    "dropping auxiliary space from O of m times n down to optimal O of n."
                ),
                "caption": "Why Fold to 1D? Drop O(m·n) space → optimal Θ(n) — ≤ 21 bytes fits in ONE L1 CPU cache line!",
            },
            {
                "spoken": (
                    "Here is the trick to updating in place without losing the diagonal. "
                    "Before overwriting d p of j, snapshot its old value into temp. "
                    "Meanwhile, prevDiag holds the diagonal from column j minus one. After computing the new cell, shift prevDiag to temp and glide right."
                ),
                "caption": "In-Place Protocol: snapshot temp ← dp[j], compute dp[j] using prevDiag, then prevDiag ← temp.",
            },
            {
                "spoken": (
                    "Watch out for the classic 1D bug! On a mismatch, d p of three still holds a stale true from the previous row. "
                    "You must explicitly overwrite it with false. With just twenty one bytes and two CPU registers, "
                    "1D Rolling DP gives us the fastest, cleanest cache-friendly solution for interviews."
                ),
                "caption": "Critical 1D Guard: Explicitly clear stale TRUE → FALSE on mismatch. Optimal Θ(n) space & L1 speed!",
            },
        ],
    },
    {
        "id": "act07",
        "title": "Method 5: Thompson NFA Automaton",
        "desc": "Why real regex engines (RE2, Rust) compile patterns into parallel state machines.",
        "beats": [
            {
                "spoken": (
                    "One final question: if a million-character string fails on character two, 1D DP still runs to the end of its nested loops. "
                    "Can we do better? Yes — compile the pattern tokens directly into Ken Thompson's Nondeterministic Finite Automaton!"
                ),
                "caption": "Why Thompson NFA? Compiles k ≤ n atoms into states — rejects dead strings the instant curr = ∅!",
            },
            {
                "spoken": (
                    "Each star token creates a self-loop for one-or-more copies plus a dashed epsilon-skip arrow to bypass it completely. "
                    "Before reading any input, an epsilon-closure wave lights up states q zero, q one, and q two in parallel."
                ),
                "caption": "Parallel Wave: Initial ε-closure activates {q0, q1, q2} simultaneously without branching recursion.",
            },
            {
                "spoken": (
                    "As characters a, a, and b arrive, active states advance in lockstep — landing squarely on Accept state q three! "
                    "And look at the mathematical duality: a state q is active after i characters if and only if d p of i and endCol of q is true. "
                    "If the active set ever empties mid-string, Thompson NFA exits immediately — powering Google RE2 and Rust regex."
                ),
                "caption": "Exact Duality: q ∈ curr_i ⇔ dp[i][endCol(q)] = TRUE · Early exit powers RE2 & Rust regex!",
            },
        ],
    },
    {
        "id": "act08",
        "title": "All 5 Methods Compared",
        "desc": "Every algorithmic leap's exact speedup, memory footprint, and when to pick each.",
        "beats": [
            {
                "spoken": (
                    "Look at the complete evolution on our Backtrack Bomb test case. "
                    "Naive recursion explodes to eight hundred twenty four calls. "
                    "Adding byte memoization cuts that by ninety two percent to sixty one calls, skipping unreachable states."
                ),
                "caption": "Evolution on Backtrack Bomb: Naive (824 calls) → Memo DFS (61 calls, −92.6% work!).",
            },
            {
                "spoken": (
                    "Bottom-Up 2D DP removes recursion overhead into eighty one clean sequential operations. "
                    "Folding to 1D Rolling DP shrinks memory to twenty one bytes inside a single L1 cache line. "
                    "And Thompson NFA finishes in just fifty operations with instant early rejection!"
                ),
                "caption": "2D DP (81 ops) → 1D Rolling (21 B L1 cache) → Thompson NFA (50 ops + early exit).",
            },
            {
                "spoken": (
                    "So which should you choose? Pick 1D Rolling DP for interviews and minimal memory, "
                    "byte Memo DFS for sparse patterns and intuitive top-down code, "
                    "or Thompson NFA whenever you are building a real streaming regex engine."
                ),
                "caption": "Rule of Thumb: 1D Rolling DP (interviews/L1) · byte[][] Memo (sparse) · Thompson NFA (streaming).",
            },
        ],
    },
]


def fmt_ts_vtt(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms_part = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms_part:03d}"


def fmt_ts_srt(sec: float) -> str:
    return fmt_ts_vtt(sec).replace(".", ",")


def fmt_mmss(sec: float) -> str:
    s = int(round(sec))
    return f"{s // 60}:{s % 60:02d}"


def main() -> None:
    os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
    from kokoro import KPipeline

    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    # Remove any old ch01..ch10 or stale wav files
    for old_wav in AUDIO_OUT_DIR.glob("*.wav"):
        old_wav.unlink()

    print(f"Loading Kokoro-82M (voice={VOICE}, speed={SPEED}, fps={FPS})...")
    pipe = KPipeline(lang_code="a")

    timeline_acts = []
    chapters_meta = []
    vtt_lines = ["WEBVTT", ""]
    srt_lines = []
    cue_idx = 1

    global_frame = 0

    for idx, act in enumerate(ACTS, start=1):
        act_id = act["id"]
        parts: list[np.ndarray] = [np.zeros(int(LEAD_SILENCE_S * SR), dtype=np.float32)]
        local_sec = LEAD_SILENCE_S
        beats_meta = []

        for b_i, beat in enumerate(act["beats"]):
            chunks = []
            for _, _, audio in pipe(beat["spoken"], voice=VOICE, speed=SPEED):
                chunks.append(np.asarray(audio, dtype=np.float32))
            wav = np.concatenate(chunks) if chunks else np.zeros(SR, dtype=np.float32)

            peak = float(np.max(np.abs(wav)))
            if peak > 0:
                wav = wav * (0.92 / peak)

            dur_s = len(wav) / SR
            b_start_s = local_sec
            b_end_s = local_sec + dur_s

            parts.append(wav)
            local_sec = b_end_s

            if b_i < len(act["beats"]) - 1:
                parts.append(np.zeros(int(BEAT_GAP_S * SR), dtype=np.float32))
                local_sec += BEAT_GAP_S

            beats_meta.append(
                {
                    "index": b_i,
                    "caption": beat["caption"],
                    "localStartSec": round(b_start_s, 3),
                    "localEndSec": round(b_end_s, 3),
                    "localStartFrame": int(round(b_start_s * FPS)),
                    "localEndFrame": int(round(b_end_s * FPS)),
                }
            )

        parts.append(np.zeros(int(END_TAIL_S * SR), dtype=np.float32))
        full_wav = np.concatenate(parts)

        # Pad to exact integer frame count at 30fps
        dur_frames = int(np.ceil((len(full_wav) / SR) * FPS))
        target_samples = int(round((dur_frames / FPS) * SR))
        if len(full_wav) < target_samples:
            full_wav = np.concatenate([full_wav, np.zeros(target_samples - len(full_wav), dtype=np.float32)])
        else:
            full_wav = full_wav[:target_samples]

        wav_path = AUDIO_OUT_DIR / f"{act_id}.wav"
        sf.write(wav_path, full_wav, SR, subtype="PCM_16")

        act_start_s = global_frame / FPS
        act_dur_s = dur_frames / FPS

        # Subtitle cues synced cleanly to act global start
        for b in beats_meta:
            g_start = act_start_s + b["localStartSec"]
            g_end = act_start_s + b["localEndSec"]
            vtt_lines.append(f"{fmt_ts_vtt(g_start)} --> {fmt_ts_vtt(g_end)}")
            vtt_lines.append(b["caption"])
            vtt_lines.append("")

            srt_lines.append(str(cue_idx))
            srt_lines.append(f"{fmt_ts_srt(g_start)} --> {fmt_ts_srt(g_end)}")
            srt_lines.append(b["caption"])
            srt_lines.append("")
            cue_idx += 1

        timeline_acts.append(
            {
                "id": act_id,
                "number": idx,
                "title": act["title"],
                "desc": act["desc"],
                "audioFile": f"audio/{act_id}.wav",
                "startFrame": global_frame,
                "durationFrames": dur_frames,
                "startSec": round(act_start_s, 3),
                "durationSec": round(act_dur_s, 3),
                "beats": beats_meta,
            }
        )

        chapters_meta.append(
            {
                "id": act_id,
                "title": f"{idx}. {act['title']}",
                "desc": act["desc"],
                "start": round(act_start_s, 2),
                "duration": round(act_dur_s, 2),
                "timeLabel": fmt_mmss(act_start_s),
            }
        )

        print(f"  [{idx}/{len(ACTS)}] {act_id}.wav -> {act_dur_s:5.2f}s ({dur_frames:4d} frames @ {FPS}fps)  starts {fmt_mmss(act_start_s)}")
        global_frame += dur_frames

    total_sec = global_frame / FPS
    timeline_payload = {
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "totalFrames": global_frame,
        "totalSeconds": round(total_sec, 3),
        "totalTimeLabel": fmt_mmss(total_sec),
        "acts": timeline_acts,
    }

    TIMELINE_JSON.write_text(json.dumps(timeline_payload, indent=2), encoding="utf-8")
    CHAPTERS_JSON.write_text(
        json.dumps(
            {
                "fps": FPS,
                "totalDuration": round(total_sec, 2),
                "totalTimeLabel": fmt_mmss(total_sec),
                "chapters": chapters_meta,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    SUBTITLES_VTT.write_text("\n".join(vtt_lines), encoding="utf-8")
    SUBTITLES_SRT.write_text("\n".join(srt_lines), encoding="utf-8")

    print(f"\nDONE: {len(ACTS)} acts | {total_sec:.2f}s ({fmt_mmss(total_sec)}) | {global_frame} frames @ {FPS}fps | {cue_idx - 1} cues")


if __name__ == "__main__":
    main()
