"""
Kokoro-82M TTS + Beat-Synced 30fps Timeline & Subtitles (VTT + SRT)
for the 18-Act (~18-19 min) Warm Slate Atelier Motion Cinema Masterclass — LC 10.

18 Continuously Morphing Acts covering 25+ Visual Examples & All 5 Algorithms:
  1. The Problem & Simple Cases
  2. Atomic x* & Why Greedy Fails
  3. Subtle Examples & Multi-Star Bridges
  4. Tricky Edge Cases & Submission Traps
  5. Contrasting Principles: Dot vs Dot-Star, Anchoring & Redundant Stars
  6. Monotonic Order, Mixed Wildcards & The 2-Rule Mental Model
  7. Deep Multi-Star Walkthroughs & Selective Collapses (NEW)
  8. Deceptive False Positives & Boundary Audits (NEW)
  9. Complete 2D DP Walkthrough II: Greedy Yield-Back ("aaa" vs "a*a") (NEW)
 10. Complete 2D DP Walkthrough III: Post-EOF Rescue vs Suffix Kill (NEW)
 11. Method 1 — Naive Recursion Tree
 12. Method 2 — Top-Down byte[][] Memo
 13. Method 3 — Bottom-Up 2D DP ("aab" vs "c*a*b")
 14. Method 4 — 1D Space-Optimized DP
 15. Method 5 — Thompson NFA Automaton
 16. Thompson NFA Early-Exit & ReDoS Defense in Production (NEW)
 17. Top 5 Interview Bugs & How to Nail LC 10 Cleanly (NEW)
 18. All 5 Methods Compared — Final Engineering Verdict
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
                    "because one literal i is missing before p star. Restore that single i, and the exact same match flips from false to true!"
                ),
                "caption": "Mississippi Flip: \"mis*is*p*.\" → FALSE (missing 'i')  vs  \"mis*is*ip*.\" → TRUE!",
            },
        ],
    },
    {
        "id": "act05_contrasts",
        "title": "Contrasting Principles: Dots, Anchors & Stars",
        "desc": "Side-by-side contrasts: '.' vs '.*' (xyz/..., xy/..., xy/.*.), anchoring ('abcd'/'d*'), and redundant stars.",
        "beats": [
            {
                "spoken": (
                    "To make every principle truly click, compare contrasting pairs side by side. "
                    "Three plain dots match x y z because both have length three, yet reject x y because a plain dot never skips. "
                    "Turn just the first dot into dot star, and now x y matches cleanly — dot star flexes to x while the mandatory dot claims y!"
                ),
                "caption": "Dot vs Dot-Star: \"xyz\"/\"...\" (T) · \"xy\"/\"...\" (F) · \"xy\"/\".*.\" (T — flexible + mandatory).",
            },
            {
                "spoken": (
                    "Next contrast: full-string anchoring versus the substring illusion. "
                    "Does d star match a b c d? No! Even though d sits at the end, anchoring begins at index zero — "
                    "a does not match d, so the match dies instantly on character zero. Add dot star before b, and a b matches immediately."
                ),
                "caption": "Anchoring Principle: \"abcd\" vs \"d*\" → FALSE (fails on 'a'!) · \"ab\" vs \".*b\" → TRUE.",
            },
            {
                "spoken": (
                    "Third contrast: redundant identical stars. Pattern a star a star a star matches a a a in ten different valid partitions! "
                    "Mathematically, adjacent identical stars collapse to one a star — yet for naive recursion, "
                    "those extra partitions create an exponential trap the moment the last character mismatches."
                ),
                "caption": "Redundant Stars: \"aaa\" vs \"a*a*a*\" has 10 valid splits — harmless for DP, fatal for naive DFS!",
            },
        ],
    },
    {
        "id": "act06_mental_model",
        "title": "Monotonic Order & The 2-Rule Mental Model",
        "desc": "Why 'aba'/'a*b*' fails while 'abab'/'a*b*a*b*' succeeds, heterogeneous 'acbb'/'a.*b', and the universal 2-rule model.",
        "beats": [
            {
                "spoken": (
                    "Now lock in one principle almost everyone forgets: matching moves strictly left to right — you can never rewind. "
                    "Pattern a star b star rejects a b a because once you leave a star to match b, you can never go back to a star for the final a! "
                    "To match alternating letters like a b a b, the pattern must supply fresh atoms in order: a star b star a star b star."
                ),
                "caption": "Monotonic Order: \"aba\" vs \"a*b*\" → FALSE (no rewind!) · \"abab\" vs \"a*b*a*b*\" → TRUE.",
            },
            {
                "spoken": (
                    "Now trace a c b b against a dot star b by hand. Anchor a matches index zero. "
                    "Dot star smoothly absorbs the mixed letters c and b, then yields the second b back so the trailing literal b locks in true! "
                    "Notice how every single example obeys the exact same local physics."
                ),
                "caption": "Hand Trace: \"acbb\" vs \"a.*b\" → TRUE ('a' anchors, .* absorbs mixed \"cb\", yields final 'b').",
            },
            {
                "spoken": (
                    "Everything we just saw collapses into two crystal-clear rules for any state i and j. "
                    "Rule one: for a literal or dot, match one character and advance both pointers. "
                    "Rule two: for a star atom, fork into zero-copy skip or one-plus-copy eat. "
                    "Before writing code, let us stress-test these two rules on multi-star puzzles, deceptive false positives, and live DP grids!"
                ),
                "caption": "Universal 2-Rule Model: Literal/Dot → advance (i+1, j+1)  ·  Star x* → Skip (j+2) ∨ Eat (i+1).",
            },
        ],
    },
    {
        "id": "act07_deep_walkthroughs",
        "title": "Deep Multi-Star Walkthroughs",
        "desc": "Coordinating 4+ star atoms: 'aabcbcb'/'a*.*b*c*b', interior anchor 'abcbccba'/'a.*b*c.*a', and 'aaaab'/'a*a*b*c*b'.",
        "beats": [
            {
                "spoken": (
                    "Let us stress-test multi-star coordination on a a b c b c b against a star, dot star, b star, c star, b. "
                    "Watch each atom choose its exact role: a star consumes a a, dot star stretches across b c b, "
                    "b star quietly drops to zero copies, c star claims c, and the trailing literal b locks in true!"
                ),
                "caption": "Multi-Star Coordination: \"aabcbcb\" vs \"a*.*b*c*b\" → TRUE (b* = 0×, .* = \"bcb\", c* = \"c\").",
            },
            {
                "spoken": (
                    "Now look at a b c b c c b a against a dot star b star c dot star a. "
                    "Notice there are three letter c's inside the string! A greedy scan picks the first c or the last c blindly, "
                    "yet our two-choice model tries splitting around every c cleanly — locking onto the bridge that lets both wildcards succeed."
                ),
                "caption": "Which Anchor 'c'? \"abcbccba\" vs \"a.*b*c.*a\" → TRUE (explores every valid interior split!).",
            },
            {
                "spoken": (
                    "One more subtle multi-star trap: a a a a b against a star, a star, b star, c star, b. "
                    "Even though b star matches the final b, both b star and c star MUST drop to zero copies "
                    "so the mandatory literal b at the very end still has its character left!"
                ),
                "caption": "Mandatory Tail Yield: \"aaaab\" vs \"a*a*b*c*b\" → TRUE (b* = 0× and c* = 0× so tail 'b' survives!).",
            },
        ],
    },
    {
        "id": "act08_false_positives",
        "title": "Deceptive False Positives & Boundary Traps",
        "desc": "Cases that look true at a glance: 'aaab'/'a*b*a', min-length trios, 'caab'/'a*b', and trailing orphan 'abbc'/'a*b*d*'.",
        "beats": [
            {
                "spoken": (
                    "Just as important as knowing why matches succeed is spotting deceptive false positives immediately. "
                    "Look at a a a b against a star b star a. Everything matches smoothly through a a a b — "
                    "then the mandatory trailing literal a runs straight into end of string and kills the match!"
                ),
                "caption": "Deceptive Tail: \"aaab\" vs \"a*b*a\" → FALSE (a*b* finishes \"aaab\", starving trailing 'a').",
            },
            {
                "spoken": (
                    "Now compare three nearly identical patterns with two mandatory dots and a trailing c star. "
                    "String a fails because length one is below minimum length two. "
                    "String a b succeeds because the two dots cover a b while dot star and c star vanish. "
                    "And a b c succeeds cleanly by letting dot star take a, the two dots take b c, and c star take zero!"
                ),
                "caption": "Min-Length Trio: \"a\"/\".*..c*\" (F) · \"ab\"/\".*..c*\" (T) · \"abc\"/\".*..c*\" (T).",
            },
            {
                "spoken": (
                    "Finally, watch both endpoint traps side by side. "
                    "In c a a b against a star b, the leading c has no matching token at index zero — instant false. "
                    "In a b b c against a star b star d star, d star vanishes cleanly, yet trailing orphan c is left uncovered — also false!"
                ),
                "caption": "Both Endpoints Anchored: \"caab\"/\"a*b\" → FALSE (leading 'c') · \"abbc\"/\"a*b*d*\" → FALSE (orphan 'c').",
            },
        ],
    },
    {
        "id": "act09_live_dp_example2",
        "title": "Hands-On DP Matrix II: Greedy Yield-Back",
        "desc": "Full 4x4 2D DP grid trace on 'aaa' vs 'a*a' proving how diagonal dp[2][2] -> dp[3][3] yields one 'a' back.",
        "beats": [
            {
                "spoken": (
                    "Before jumping into code, watch how a tiny four by four Dynamic Programming grid solves our greedy yield-back trap: "
                    "a a a against a star a. In Row zero, d p of zero zero is true, and skipping a star sets d p of zero two to true."
                ),
                "caption": "Hands-On Grid II (\"aaa\" vs \"a*a\"): Row 0 sets dp[0][0] = T and hops across a* to dp[0][2] = T.",
            },
            {
                "spoken": (
                    "In Row one, look at column three: d p of one three becomes true because the diagonal reads d p of zero two — "
                    "meaning a star took zero copies and literal a matched the first a! Meanwhile column two also stays true for one copy."
                ),
                "caption": "Row 1 tracks BOTH futures simultaneously: dp[1][2] = T (a* eats 1×) AND dp[1][3] = T (a* = 0×, tail 'a').",
            },
            {
                "spoken": (
                    "Now watch the magic on Row three! Column two holds true where greedy a star swallowed all three a's. "
                    "Yet d p of three three ignores column two on Row three — instead, its diagonal arrow reaches up-left to d p of two two, "
                    "automatically yielding the third a back to the trailing literal a without any backtracking!"
                ),
                "caption": "Automatic Yield-Back: dp[3][3] reads diagonal dp[2][2] = T (where a* stopped at \"aa\") → TRUE!",
            },
        ],
    },
    {
        "id": "act10_live_dp_example3",
        "title": "Hands-On DP Matrix III: Post-EOF vs Suffix Kill",
        "desc": "Side-by-side live DP matrices contrasting 'a' vs 'ab*c*' (Row 1 cascade) against 'ab' vs '.*c' (dead last column).",
        "beats": [
            {
                "spoken": (
                    "Now compare two opposite matrix signatures side by side so you can recognize them on sight. "
                    "On the left is a against a b star c star. Row one matches a at d p of one one — "
                    "then two consecutive horizontal skip arrows leap from column one to column three to column five, turning the corner true!"
                ),
                "caption": "Post-EOF Matrix Signature (\"a\" vs \"ab*c*\"): Row 1 chains dp[1][1] → dp[1][3] → dp[1][5] = TRUE.",
            },
            {
                "spoken": (
                    "On the right is a b against dot star c. Watch column two — the dot star column — glow true all the way down every row! "
                    "Yet column three, the mandatory literal c, stays stubbornly false on every single row because neither a nor b equals c."
                ),
                "caption": "Suffix-Kill Signature (\"ab\" vs \".*c\"): Col 2 (.*) is all TRUE, yet Col 3 ('c') stays all FALSE!",
            },
            {
                "spoken": (
                    "Those three mental snapshots — zero-skip plus eat, diagonal yield-back, and horizontal post-EOF cascades — "
                    "cover every visual pattern you will ever encounter in regular expression matching. "
                    "Now let us build all five algorithms from scratch and measure every single speedup!"
                ),
                "caption": "You now recognize every core DP signature — next, let's build and benchmark all 5 algorithms!",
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
        "id": "act16_nfa_vs_dp_live",
        "title": "NFA Early-Exit & ReDoS Defense in Production",
        "desc": "Live early-exit on 'abcd'/'d*' (1 step!) and 'mississippi' abort, plus why backtracking engines suffer ReDoS.",
        "beats": [
            {
                "spoken": (
                    "Why do production systems like Google RE2 and Rust's regex crate insist on Thompson NFA instead of 2D DP or backtracking? "
                    "Watch a b c d against d star. Bottom-up DP still sweeps all ten cells — "
                    "while Thompson NFA checks character zero, sees active set curr become empty, and aborts immediately on step one!"
                ),
                "caption": "Early Exit Win: On \"abcd\" vs \"d*\", Thompson NFA sees curr = ∅ on 'a' and returns FALSE on step 1!",
            },
            {
                "spoken": (
                    "The exact same speedup hits on Mississippi against m i s star i s star p star dot. "
                    "The parallel wave tracks every valid prefix through m i s s i s s, hits the missing i, "
                    "and collapses to the empty set at index eight — refusing to waste a single cycle scanning the rest of the string!"
                ),
                "caption": "Mid-String Abort: On Mississippi (FALSE), Thompson NFA kills dead waves at s[8] = 'p' immediately.",
            },
            {
                "spoken": (
                    "Most importantly, Thompson NFA eliminates Regular Expression Denial of Service — ReDoS. "
                    "On thirty a's followed by b against five repeated a stars and c, classical backtracking engines execute billions of calls and hang servers — "
                    "while Thompson NFA merges parallel states in linear time and finishes in microseconds!"
                ),
                "caption": "ReDoS Immunity: Backtracking hangs for billions of calls on \"a\"×30+\"b\" — Thompson NFA takes ~150 ops!",
            },
        ],
    },
    {
        "id": "act17_interview_pitfalls",
        "title": "Top 5 Coding Bugs & Interview Mastery Guide",
        "desc": "The 5 classic mistakes in LC 10 implementations (Row 0, off-by-one, 1D stale T→F, boxing, NFA epsClose) and exact fixes.",
        "beats": [
            {
                "spoken": (
                    "Before we wrap up with our five-method comparison, memorize the five coding bugs that trip up ninety percent of interview solutions. "
                    "Bug one: forgetting the Row zero star loop, leaving d p of zero j false on leading stars. "
                    "Bug two: mixing one-indexed DP coordinates with zero-indexed strings — always read s at i minus one and p at j minus two for a star!"
                ),
                "caption": "Bugs 1 & 2: Always initialize Row 0 (dp[0][j] = dp[0][j-2]) and index s[i-1], p[j-2] carefully!",
            },
            {
                "spoken": (
                    "Bug three: in one-dimensional Rolling DP, forgetting to overwrite mismatches with false leaks stale true values from the previous row! "
                    "Bug four: allocating boxed Boolean arrays in Java Top-Down Memo wastes heap objects — always use primitive byte arrays."
                ),
                "caption": "Bugs 3 & 4: Clear stale TRUE → FALSE in 1D DP · Use primitive byte[][] (zero boxing) in Memo DFS!",
            },
            {
                "spoken": (
                    "And bug five: in Thompson NFA, forgetting to run epsilon-closure both before the loop AND after every character transition "
                    "misses trailing zero-copy stars like a against a b star c star! Master these five guards, and your code will pass every test on the first run."
                ),
                "caption": "Bug 5: Run ε-closure before reading s AND after every character to catch post-EOF trailing stars!",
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
