"""
Generate 10-chapter beat-synced Kokoro-82M narration + exact Remotion frame timeline
plus WebVTT (.vtt), SubRip (.srt), and chapters.json for LC 10 Regular Expression Matching.
"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline

VIDEO_DIR = Path(__file__).resolve().parent
REMOTION_DIR = VIDEO_DIR / "remotion"
AUDIO_DIR = REMOTION_DIR / "public" / "audio"
SRC_DIR = REMOTION_DIR / "src"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
SRC_DIR.mkdir(parents=True, exist_ok=True)

VOICE = "am_michael"
SPEED = 1.18
SAMPLE_RATE = 24000
FPS = 20
LEAD_SEC = 0.25
GAP_SEC = 0.16
TAIL_SEC = 0.45

CHAPTERS = [
    {
        "num": "01",
        "id": "simple_cases",
        "eyebrow": "Problem Rules & Simple Examples",
        "title": "Regular Expression Matching (LC 10)",
        "cues": [
            {
                "beat": "intro",
                "spoken": "Welcome to LeetCode ten, Regular Expression Matching. Given string s and pattern p, we must match the entire string using dot for any single character and star for zero or more of the preceding element.",
                "caption": "LC 10: Match the ENTIRE string s with pattern p using '.' (any 1 char) and '*' (0+ of preceding element)."
            },
            {
                "beat": "ex1",
                "spoken": "Let's start with three simple examples. First, string a a against pattern a returns false, because a single a covers only half the string, and partial substring matches do not count.",
                "caption": 'Example 1: s = "aa", p = "a" → FALSE (full-string anchoring rejects partial matches).'
            },
            {
                "beat": "ex2",
                "spoken": "Second, string a a against pattern a star returns true. The star repeats the preceding character a twice to match both characters exactly.",
                "caption": 'Example 2: s = "aa", p = "a*" → TRUE (a* repeats "a" 2× to cover "aa").'
            },
            {
                "beat": "ex3",
                "spoken": "Third, string a b against dot star returns true. Dot star means zero or more of any character, so it expands into two dots matching both a and b.",
                "caption": 'Example 3: s = "ab", p = ".*" → TRUE (".*" expands to ".." matching any 2 characters).'
            }
        ]
    },
    {
        "num": "02",
        "id": "atomic_tokens",
        "eyebrow": "Fundamental Mental Model",
        "title": "Atomic x* Quantifiers & Concrete Alignment",
        "cues": [
            {
                "beat": "never_alone",
                "spoken": "The most important mental shift in this problem is that star never stands alone. It fuses tightly to the character before it, turning pattern c star a star b into three atomic units: c star, a star, and literal b.",
                "caption": 'Star never stands alone: p = "c*a*b" fuses into 3 atomic tokens: [c*], [a*], and [b].'
            },
            {
                "beat": "zero_copy",
                "spoken": "Now match input a a b against those three tokens. Because c does not appear in our string, atomic token c star simply chooses zero copies and vanishes into the empty string epsilon.",
                "caption": 'Zero-copy skip: [c*] chooses 0× → ε, vanishing cleanly without consuming s.'
            },
            {
                "beat": "repeat_copy",
                "spoken": "Next, a star repeats twice to consume both a's, and literal b consumes the final b. Every character of s is covered, producing a verified full-string match.",
                "caption": 'Full alignment: c* → ε (0×) · a* → "aa" (2×) · b → "b" (1×) ⇒ TRUE.'
            }
        ]
    },
    {
        "num": "03",
        "id": "edge_cases_1",
        "eyebrow": "Edge Cases · Part 1",
        "title": "Greedy Yield-Back, Row-0 Cascade & Trailing Stars",
        "cues": [
            {
                "beat": "greedy_trap",
                "spoken": "Simple examples look easy, so let's examine the edge cases that break naive solutions. First is the greedy trap: input triple a against pattern a star followed by literal a. If a star greedily swallows all three a's, the trailing literal a hits an empty string and falsely fails.",
                "caption": 'Edge Case 1 (Greedy Trap): s = "aaa", p = "a*a" — greedy a* eats all 3 chars and starves trailing "a"!'
            },
            {
                "beat": "yield_back",
                "spoken": "To succeed, a star must stop at two copies and yield the third a to the literal token. Since we cannot predict the future greedily, we must track zero-skip and consume branches simultaneously.",
                "caption": 'Yield-Back Fix: a* consumes 2× ("aa") and yields final "a" to literal a ⇒ TRUE.'
            },
            {
                "beat": "row0_cascade",
                "spoken": "Second is the empty-prefix star cascade: input b against a star c star b. Before matching b, both a star and c star must vanish in sequence to match the empty string epsilon.",
                "caption": 'Edge Case 2 (Row-0 Cascade): s = "b", p = "a*c*b" — chained leading stars match ε via j − 2.'
            },
            {
                "beat": "trailing_star",
                "spoken": "Third is trailing star cleanup: input a against a b star. Even after string s has completely ended, trailing b star still skips cleanly with zero copies to return true.",
                "caption": 'Edge Case 3 (Trailing Star): s = "a", p = "ab*" — b* skips with 0× even after s is exhausted ⇒ TRUE.'
            }
        ]
    },
    {
        "num": "04",
        "id": "edge_cases_2",
        "eyebrow": "Edge Cases · Part 2",
        "title": "Anchoring Traps, Mississippi & Backtrack Bomb",
        "cues": [
            {
                "beat": "suffix_trap",
                "spoken": "Now watch two classic false traps. For a b against dot star c, dot star absorbs a b, yet the required literal c at the end kills every path. Similarly, single a against dot star dot dot a star fails because two literal dots force a minimum string length of two.",
                "caption": 'Edge Cases 4 & 5: "ab" vs ".*c" → FALSE (anchoring trap) · "a" vs ".*..a*" → FALSE (min length ≥ 2).'
            },
            {
                "beat": "mississippi",
                "spoken": "Next is the famous LeetCode test case mississippi. Pattern m i s star i s star p star dot fails because an i is missing before p star. Inserting that single i restores a complete match.",
                "caption": 'Edge Case 6 (Mississippi): "mis*is*p*." → FALSE (missing "i"), while "mis*is*ip*." → TRUE.'
            },
            {
                "beat": "backtrack_bomb",
                "spoken": "Finally, the catastrophic backtrack bomb: seven a's and a b against four chained a stars ending in c. Plain backtracking tries every way to partition seven a's across four stars before discovering c can never match, exploding to eight hundred twenty four wasted recursive calls.",
                "caption": 'Edge Case 7 (Backtrack Bomb): "aaaaaaab" vs "a*a*a*a*c" explodes naive recursion to 824+ calls (Ω(2^min(m,n))).'
            }
        ]
    },
    {
        "num": "05",
        "id": "naive_recursion",
        "eyebrow": "Method 1 of 5 · Baseline",
        "title": "Naive Recursion & Overlapping Subproblems",
        "cues": [
            {
                "beat": "recurrence",
                "spoken": "Let's walk through all five solution methods, starting with Method One: naive top-down recursion. Function match of i and j tests whether suffix s from i matches suffix p from j. When p of j plus one is a star, we branch into zero copies at j plus two, or one-plus copies at i plus one if the first characters match.",
                "caption": "Method 1 (Naive Recursion): Look ahead at p[j+1] == '*' and branch into match(i, j+2) ∨ (first ∧ match(i+1, j))."
            },
            {
                "beat": "explosion",
                "spoken": "Look at what happens on the recursion tree: taking one copy then skipping reaches the exact same suffix one comma two as skipping first then consuming. These duplicate subproblems multiply along every level, causing exponential O of two to the m plus n runtime.",
                "caption": "Overlapping subproblems (1,2), (1,4), (2,2) get re-solved exponentially many times → O(2^(m+n)) TLE!"
            }
        ]
    },
    {
        "num": "06",
        "id": "top_down_memo",
        "eyebrow": "Method 2 of 5 · Top-Down DP",
        "title": "Top-Down Memoized DFS with byte[][] Cache",
        "cues": [
            {
                "beat": "cache_grid",
                "spoken": "Method Two fixes exponential blowup in two lines: Top-Down Memoized DFS. We store every solved suffix pair i comma j inside a primitive byte matrix — zero for unvisited, plus one for true, and minus one for false, avoiding Java Boolean object boxing.",
                "caption": "Method 2 (Top-Down Memo): Primitive byte[m+1][n+1] memo (0 = unseen, +1 = TRUE, -1 = FALSE) avoids boxing."
            },
            {
                "beat": "cache_hit",
                "spoken": "Whenever a second branch reaches a suffix already in memo, we return the cached boolean in O of one time, pruning an entire duplicate subtree instantly. Better yet, logical OR short-circuits as soon as the zero-skip branch succeeds.",
                "caption": "O(1) CACHE HIT prunes duplicate subtrees instantly; short-circuit || skips unnecessary 1+× calls."
            },
            {
                "beat": "lazy_win",
                "spoken": "Because top-down only evaluates reachable suffix pairs, on the Backtrack Bomb it drops eight hundred twenty four naive calls down to sixty one calls, skipping sixty percent of the matrix completely in O of m times n worst-case time.",
                "caption": "Lazy Reachability Win: 824 naive calls → 61 memo calls (36/90 cells visited, 60% skipped) in O(m·n) time."
            }
        ]
    },
    {
        "num": "07",
        "id": "dp_2d",
        "eyebrow": "Method 3 of 5 · Bottom-Up Table",
        "title": "Bottom-Up 2D Dynamic Programming Walkthrough",
        "cues": [
            {
                "beat": "state_base",
                "spoken": "Method Three eliminates recursion stack overhead using Bottom-Up 2D Dynamic Programming. Cell d p of i and j asks whether prefix s of length i matches pattern prefix j. We seed d p of zero zero as true, while column zero stays false automatically via Java's zero-initialized boolean array.",
                "caption": "Method 3 (2D DP): dp[i][j] = s[0..i) matches p[0..j). Base: dp[0][0] = TRUE, Col 0 (i ≥ 1) = FALSE."
            },
            {
                "beat": "row0_arcs",
                "spoken": "Next we initialize row zero for the empty string. At every star column, taking zero copies lets us copy two columns left, propagating true from column zero to column two for c star, and to column four for a star.",
                "caption": "Row 0 Cascade: When p[j-1] == '*', dp[0][j] = dp[0][j-2] propagates TRUE across c* (j=2) and a* (j=4)."
            },
            {
                "beat": "or_gate",
                "spoken": "Inside the grid, watch star cell d p of one four, matching a against c star a star. Branch A drops a star by reading two columns left at d p of one two — false. Branch B confirms a matches a, then reads one row up at d p of zero four — true. Their OR-gate sets d p of one four to true, and the same vertical eat carries down to d p of two four.",
                "caption": "Kleene OR-Gate at dp[1][4] & dp[2][4]: dp[i][j-2] (0× skip) ∨ (match ∧ dp[i-1][j]) (1+× eat) ⇒ TRUE."
            },
            {
                "beat": "backtrack",
                "spoken": "Finally at d p of three five, literal b matches b, inheriting diagonal d p of two four which is true. Backtracking from bottom-right to top-left traces the exact winning derivation in Theta of m times n time and space.",
                "caption": 'Diagonal match dp[3][5] = dp[2][4] = TRUE · Backtrack path proves c*→ε, a*→"aa", b→"b" in Θ(m·n).'
            }
        ]
    },
    {
        "num": "08",
        "id": "dp_1d",
        "eyebrow": "Method 4 of 5 · Optimal Space",
        "title": "1D Space-Optimized Rolling DP (Θ(n) Space)",
        "cues": [
            {
                "beat": "collapse",
                "spoken": "Method Four achieves optimal memory: 1D Space-Optimized Rolling DP. Notice row i only ever reads row i minus one and two columns left in row i itself, so we collapse the entire 2D matrix into a single boolean array of length n plus one.",
                "caption": "Method 4 (1D Rolling DP): Collapse boolean[m+1][n+1] into a single boolean[n+1] row (Θ(n) space)."
            },
            {
                "beat": "registers",
                "spoken": "Sweeping left to right creates two live zones inside one array: slots to the left already hold row i for zero-skip lookups at j minus two, while slots on the right still hold row i minus one. Two scalar CPU registers bridge the overwrite: temp saves old d p of j before writing, and prev diag carries the diagonal forward.",
                "caption": "Two CPU Registers: temp saves old dp[i-1][j] before overwrite; prevDiag shifts dp[i-1][j-1] to j+1."
            },
            {
                "beat": "stale_clear",
                "spoken": "Watch this crucial 1D safety rule at column three: d p of three still held a stale true from row one. Unlike 2D DP, 1D DP must explicitly write false on mismatches so stale trues never leak. Peak memory shrinks to twenty-one bytes, fitting inside a single L1 cache line.",
                "caption": "1D Safety Trap: Always overwrite mismatches with FALSE (clearing stale T→F). Peak ≤ 21 bytes (1 L1 cache line)!"
            }
        ]
    },
    {
        "num": "09",
        "id": "thompson_nfa",
        "eyebrow": "Method 5 of 5 · Automata Theory",
        "title": "Thompson NFA Parallel State Machine",
        "cues": [
            {
                "beat": "compile",
                "spoken": "Method Five reveals the deep computer science duality behind regex engines: Thompson's Non-Deterministic Finite Automaton. Compiling c star a star b yields four states where every star gets an overhead self-loop for repeating and a dashed epsilon edge for free zero-copy skips.",
                "caption": 'Method 5 (Thompson NFA): Compile p = "c*a*b" into k+1 = 4 states (star = self-loop + dashed ε bypass).'
            },
            {
                "beat": "eps_init",
                "spoken": "Starting at q zero, a single left-to-right epsilon closure activates q zero, q one, and q two simultaneously. Mathematically, active state q after i characters is true if and only if d p of i and the token's end column is true!",
                "caption": "Initial ε-Closure activates {q0, q1, q2} in parallel — exact bijection: q ∈ curr_i ⇔ dp[i][endCol(q)] = TRUE."
            },
            {
                "beat": "simulate",
                "spoken": "Streaming our input character by character: the first a fires q one's self-loop and epsilon closure keeps q one and q two active. The second a repeats the loop, and final b advances q two directly into accepting state q three. If the active set ever goes empty, the NFA exits immediately — zero backtracking, guaranteed O of m times k time.",
                "caption": "Parallel Stream: 'a' → {q1,q2} · 'a' → {q1,q2} · 'b' → {q3} ACCEPT! Exits early whenever active set hits ∅."
            }
        ]
    },
    {
        "num": "10",
        "id": "all_methods_summary",
        "eyebrow": "Complete Engineering Comparison",
        "title": "All 5 Methods Compared — Complexity & Tradeoffs",
        "cues": [
            {
                "beat": "table",
                "spoken": "Let's compare all five methods side by side on time, space, and real operation counts on the Backtrack Bomb. Naive recursion blows up exponentially to eight hundred twenty four calls. Bottom-up 2D and 1D DP run in deterministic Theta of m times n, Top-Down Memo visits only sixty one sparse calls, and Thompson NFA finishes in just fifty operations with early exit.",
                "caption": "Head-to-Head on Backtrack Bomb: Naive 824 calls vs 2D/1D DP 81 ops vs Memo 61 calls vs NFA 50 ops."
            },
            {
                "beat": "takeaway",
                "spoken": "Which should you choose? Use 1D Rolling DP for unbeatable L1-cache speed and Theta of n space, Top-Down byte Memo when patterns are sparse, and Thompson NFA for real-world streaming engines like RE2 and Rust regex. Explore all twelve edge cases interactively in the studio!",
                "caption": "Pick 1D Rolling DP for optimal Θ(n) L1 speed, byte[][] Memo for sparse graphs, or Thompson NFA for early-exit streaming."
            }
        ]
    }
]


def fmt_vtt(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"


def fmt_srt(sec: float) -> str:
    return fmt_vtt(sec).replace(".", ",")


def main():
    print(f"Loading Kokoro-82M (voice={VOICE}, speed={SPEED})...")
    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")

    timeline_chapters = []
    chapters_meta = []
    vtt_lines = ["WEBVTT", ""]
    srt_lines = []
    srt_idx = 1
    global_frame = 0

    for ch in CHAPTERS:
        num = ch["num"]
        print(f"[{num}/10] Synthesizing {ch['id']} ({len(ch['cues'])} beats)...")
        wav_parts = [np.zeros(int(SAMPLE_RATE * LEAD_SEC), dtype=np.float32)]
        local_sec = LEAD_SEC
        cue_records = []

        for idx, cue in enumerate(ch["cues"]):
            seg_chunks = []
            for _, _, audio in pipeline(cue["spoken"], voice=VOICE, speed=SPEED, split_pattern=r"(?<=[.!?])\s+"):
                if audio is not None and len(audio) > 0:
                    seg_chunks.append(np.asarray(audio, dtype=np.float32))
                    seg_chunks.append(np.zeros(int(SAMPLE_RATE * 0.10), dtype=np.float32))
            seg = np.concatenate(seg_chunks[:-1]) if seg_chunks else np.zeros(SAMPLE_RATE, dtype=np.float32)

            # Soft peak normalization per beat for uniform broadcast presence
            pk = float(np.max(np.abs(seg))) if len(seg) else 0.0
            if pk > 1e-6:
                seg = seg * (0.85 / pk)

            seg_dur = len(seg) / SAMPLE_RATE
            start_s = local_sec
            end_s = local_sec + seg_dur
            start_f = int(round(start_s * FPS))
            end_f = int(round(end_s * FPS))

            cue_records.append({
                "beat": cue["beat"],
                "caption": cue["caption"],
                "startSec": round(start_s, 3),
                "endSec": round(end_s, 3),
                "startFrame": start_f,
                "endFrame": end_f
            })

            wav_parts.append(seg)
            local_sec = end_s
            if idx < len(ch["cues"]) - 1:
                wav_parts.append(np.zeros(int(SAMPLE_RATE * GAP_SEC), dtype=np.float32))
                local_sec += GAP_SEC

        wav_parts.append(np.zeros(int(SAMPLE_RATE * TAIL_SEC), dtype=np.float32))
        local_sec += TAIL_SEC

        full_wav = np.concatenate(wav_parts)
        dur_frames = int(np.ceil(len(full_wav) / SAMPLE_RATE * FPS))
        # Pad audio samples cleanly to exact dur_frames boundary
        exact_samples = int(round(dur_frames / FPS * SAMPLE_RATE))
        if len(full_wav) < exact_samples:
            full_wav = np.pad(full_wav, (0, exact_samples - len(full_wav)))
        else:
            full_wav = full_wav[:exact_samples]

        out_wav = AUDIO_DIR / f"ch{num}.wav"
        sf.write(str(out_wav), full_wav, SAMPLE_RATE, subtype="PCM_16")
        dur_sec = dur_frames / FPS
        global_start_sec = global_frame / FPS
        print(f"    -> {out_wav.name} ({dur_sec:.2f}s, {dur_frames} frames)")

        # Emit exact subtitle cues into VTT + SRT
        for rec in cue_records:
            gs = global_start_sec + rec["startSec"]
            ge = global_start_sec + rec["endSec"]
            vtt_lines.append(f"{fmt_vtt(gs)} --> {fmt_vtt(ge)}")
            vtt_lines.append(rec["caption"])
            vtt_lines.append("")
            srt_lines.append(str(srt_idx))
            srt_lines.append(f"{fmt_srt(gs)} --> {fmt_srt(ge)}")
            srt_lines.append(rec["caption"])
            srt_lines.append("")
            srt_idx += 1

        timeline_chapters.append({
            "num": num,
            "id": ch["id"],
            "eyebrow": ch["eyebrow"],
            "title": ch["title"],
            "audioFile": f"audio/ch{num}.wav",
            "globalStartFrame": global_frame,
            "durationFrames": dur_frames,
            "startSec": round(global_start_sec, 2),
            "durationSec": round(dur_sec, 2),
            "cues": cue_records
        })

        chapters_meta.append({
            "num": num,
            "id": ch["id"],
            "title": ch["title"],
            "start": round(global_start_sec, 2),
            "duration": round(dur_sec, 2)
        })

        global_frame += dur_frames

    timeline = {
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "totalFrames": global_frame,
        "totalDurationSec": round(global_frame / FPS, 2),
        "chapters": timeline_chapters
    }

    (SRC_DIR / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")
    (VIDEO_DIR / "chapters.json").write_text(json.dumps(chapters_meta, indent=2), encoding="utf-8")
    (VIDEO_DIR / "subtitles.vtt").write_text("\n".join(vtt_lines), encoding="utf-8")
    (VIDEO_DIR / "subtitles.srt").write_text("\n".join(srt_lines), encoding="utf-8")

    print(f"\nALL 10 KOKORO CHAPTERS SYNTHESIZED! Total: {timeline['totalDurationSec']}s ({global_frame} frames @ {FPS}fps)")
    print("Emitted: timeline.json, chapters.json, subtitles.vtt, subtitles.srt")


if __name__ == "__main__":
    main()
