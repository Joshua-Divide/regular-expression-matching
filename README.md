# Regular Expression Matching (LC 10)

Interactive 4-mode algorithm studio for **LeetCode 10: Regular Expression Matching**, built around a calm, uncompressed **3-compartment workspace** with **20 categorized edge-case presets**, live **Previous → Current → Up Next** step continuity, shareable URL hash state, and an embedded 10-act 30fps animated video explainer (`video/regex_matching_explainer.mp4`).

---

## 1. Interactive Studio Architecture

The visualizer separates controls, primary visuals, and deep explanations into three calm, dedicated compartments so no visualization is ever squeezed:

1. **Compartment 1 — Scenario, Edge-Case & Continuity Strip:**
   - Displays the active edge case, category badge, expected verdict, and a **1-click Edge-Case Preset Switcher** across all 12 curated cases (filterable by category directly on stage).
   - Includes a **Jump to Key Moment** button that leaps straight to the defining transition of the active edge case in whichever of the 4 algorithm modes is active.
   - Displays a clickable **4-Stage Phase Continuity Bar** (`1. Base / Compile → 2. Row 0 / ε-Init → 3. Core Sweep → 4. Verdict & Proof`).
2. **Compartment 2 — Uncompressed Full-Width Primary Visualization Canvas:**
   - **Live Input & Regex Tokenizer**: Spacious character tiles with atomic `x*` quantifier capsules (`0..∞`) and verified match alignments.
   - **Mode 1 · Bottom-Up 2D DP**: Full-width matrix with edge-anchored 1:1 SVG dependency vectors (`0×` skip, `1+×` eat, diagonal), a **Previous-Step Continuity Trail** ring, click-to-inspect cells, and emerald winning backtrack derivation paths.
   - **Mode 2 · 1D Rolling DP**: Spacious 3-card Register Tray (`prevDiag`, `temp`, `Overwrite Guard`) above the Ghost Previous Row and Live In-Place `boolean[n + 1]` array with animated SVG dataflow vectors.
   - **Mode 3 · Top-Down Memoized DFS**: Full-width Call Stack Ribbon and 1:1 SVG Call Tree (`Fit View`, `1:1 Scroll`, `Center Active`) stacked cleanly above the sparse `byte[][] memo` cache matrix.
   - **Mode 4 · Thompson NFA Engine**: Full-width Thompson NFA automaton SVG (`START` clearance, glowing active rings, self-loops, dashed `ε` arcs, double-ring `ACCEPT`) with live Active State Set & exact DP bijection below.
3. **Compartment 3 — Dedicated Area Explanation & Continuity:**
   - **Card A · Live Transition Mechanics**: Spacious mode-specific decision breakdown (2D DP Boolean OR/Direct Gate, 1D DP 3-stage `save temp → overwrite dp[j] → shift prevDiag` register trace, Memo cache/short-circuit trace, or NFA parallel transition & `ε`-closure).
   - **Card B · Step Continuity (`Previous → Current → Up Next`)**: Clickable 3-row timeline eliminating visual and conceptual jumps between consecutive steps.
   - **Card C · Active Edge-Case Briefing & Visual Guide**: Explains *why* the active edge case matters, the exact *pitfall* that breaks naive/greedy code, *what to watch for*, and a visual legend for the active mode.
4. **Pro UX & Video Explainer:**
   - **URL Hash Persistence & Share Link**: Automatically syncs `#mode=...&s=...&p=...` in the URL for one-click sharing.
   - **Animated Video Explainer (`V`)**: Built-in modal player for `video/regex_matching_explainer.mp4` with interactive chapter seeking.

---

## 2. Problem Specification

Given an input string `s` and a pattern `p`, implement full-string regular expression matching supporting:

- `'.'` — matches any single character.
- `'*'` — matches **zero or more** of the preceding element (`x*` forms one atomic quantifier).

The match must cover the **entire** input string `s` (not a partial substring).

### Constraints
- $1 \le \text{s.length} \le 20$, containing only lowercase English letters `a–z`.
- $1 \le \text{p.length} \le 20$, containing only lowercase English letters `a–z`, `'.'`, and `'*'`.
- For every `'*'`, a preceding valid element is guaranteed (no leading `'*'`, no consecutive `'**'`).

---

## 3. 20 Curated Edge-Case Presets

| Category | # | Preset | Input (`s`, `p`) | Expected | Core Concept / Trap Tested |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **Core Rules** | 1 | Exact Length Mismatch | `s = "aa"`, `p = "a"` | `FALSE` | LC 10 Ex 1 — strict full-string anchoring |
| **Core Rules** | 2 | Basic Star Expansion | `s = "aa"`, `p = "a*"` | `TRUE` | LC 10 Ex 2 — `0× → 1× → 2×` quantifier growth |
| **Core Rules** | 3 | Wildcard Dot-Star | `s = "ab"`, `p = ".*"` | `TRUE` | LC 10 Ex 3 — `.*` absorbs heterogeneous characters |
| **Core Rules** | 4 | Dot-Only Length Anchoring | `s = "xy"`, `p = "..."` | `FALSE` | Three unstarred dots demand length `3` (zero stars) |
| **Star & Empty Traps** | 5 | Zero-Skip & Repeat | `s = "aab"`, `p = "c*a*b"` | `TRUE` | `c*` takes `0×` (`j - 2`) while `a*` consumes `"aa"` |
| **Star & Empty Traps** | 6 | Row-0 Star Cascade | `s = "b"`, `p = "a*c*b"` | `TRUE` | Row 0 propagates `TRUE` across chained empty-matching stars |
| **Star & Empty Traps** | 7 | Trailing Star Cleanup | `s = "a"`, `p = "ab*"` | `TRUE` | Skips trailing `b*` *after* input `s` is already exhausted |
| **Star & Empty Traps** | 8 | Chained Post-EOF Stars | `s = "a"`, `p = "ab*c*"` | `TRUE` | Multiple consecutive trailing stars collapse after `i = m` |
| **Star & Empty Traps** | 9 | Interleaved Star Puzzle | `s = "aaca"`, `p = "ab*a*c*a"` | `TRUE` | Classic LC 10 trap: `b* = 0×`, `a* = 1×`, `c* = 1×`, literal `'a'` |
| **Greedy & Anchoring** | 10 | Greedy Failure (Yield-Back) | `s = "aaa"`, `p = "a*a"` | `TRUE` | Proves greedy fails; `a*` must yield one `'a'` to literal `'a'` |
| **Greedy & Anchoring** | 11 | Dot-Star Suffix Trap | `s = "ab"`, `p = ".*c"` | `FALSE` | `.*` absorbs `"ab"`, yet trailing literal `'c'` kills the match |
| **Greedy & Anchoring** | 12 | Minimum Length Dot Trap | `s = "a"`, `p = ".*..a*"` | `FALSE` | Two mandatory dots enforce minimum string length $\ge 2$ |
| **Greedy & Anchoring** | 13 | Full Zero-Copy Yield-Back | `s = "aa"`, `p = "a*aa"` | `TRUE` | `a*` must surrender ALL copies (`0×`) for mandatory `"aa"` suffix |
| **Greedy & Anchoring** | 14 | Instant Early-Exit Mismatch | `s = "abcd"`, `p = "d*"` | `FALSE` | Thompson NFA rejects on char `0` (`curr = ∅`) without scanning `"bcd"` |
| **Wildcard & Multi-Star** | 15 | Dot-Star + Star Yield | `s = "bbbba"`, `p = ".*a*a"` | `TRUE` | `.*` eats `"bbbb"`, `a*` drops to `0×`, literal `'a'` anchors end |
| **Wildcard & Multi-Star** | 16 | Double Dot-Star Bridge | `s = "abcde"`, `p = "a.*c.*e"` | `TRUE` | Middle literal `'c'` bridges two independent `.*` wildcards |
| **Wildcard & Multi-Star** | 17 | Dual Valid Derivations | `s = "abbc"`, `p = "a.*b*c"` | `TRUE` | Two distinct valid paths merge into one DP / NFA boolean state |
| **Stress & Backtracking** | 18 | Mississippi (False) | `s = "mississippi"`, `p = "mis*is*p*."` | `FALSE` | Missing literal `'i'` before `p*` kills all surviving paths |
| **Stress & Backtracking** | 19 | Mississippi (True) | `s = "mississippi"`, `p = "mis*is*ip*."` | `TRUE` | Restoring literal `'i'` reopens full derivation (sparse Memo win) |
| **Stress & Backtracking** | 20 | Backtrack Bomb | `s = "aaaaaaab"`, `p = "a*a*a*a*c"` | `FALSE` | Triggers $824$ naive calls ($13\times$ Memo's $61$) vs polynomial DP, Memo & NFA |

---

## 4. Core Recurrence & Key Pitfalls

Define `dp[i][j]` as `true` iff prefix `s[0 .. i - 1]` matches pattern prefix `p[0 .. j - 1]`:

$$\text{dp}[i][j] = \begin{cases} \text{dp}[i][j - 2] \lor \big(\text{match}(s_{i-1}, p_{j-2}) \land \text{dp}[i - 1][j]\big) & \text{if } p_{j-1} = \text{'*'} \\ \text{match}(s_{i-1}, p_{j-1}) \land \text{dp}[i - 1][j - 1] & \text{otherwise} \end{cases}$$

where $\text{match}(a, b) \iff (b = \text{'.'} \lor a = b)$.

1. **Row 0 (`i = 0`, Empty String `""`) Is Not All `false`:**
   Patterns like `a*`, `c*a*`, or `.*b*` match `""` by taking 0 copies of every star token: `dp[0][j] = dp[0][j - 2]` whenever `p.charAt(j - 1) == '*'`.
2. **Why Greedy Fails (`s = "aaa"`, `p = "a*a"`):**
   Greedily letting `a*` consume all three `'a'` characters starves the trailing literal `'a'`. DP and NFA track both the `0×` skip (`j - 2`) and `1+×` eat (`i - 1`) outcomes simultaneously.
3. **Why Naive Recursion Blows Up (`s = "aaaaaaab"`, `p = "a*a*a*a*c"`):**
   Without memoization, identical suffixes `(i, j)` are re-solved along exponentially many quantifier splits ($\Omega(2^{\min(m, n)})$). Memoization, DP, and Thompson NFA collapse identical states into $O(m \cdot n)$ worst-case time.
4. **1D Rolling Overwrite Safety:**
   In 1D DP, `dp[j]` holds Row `i - 1` before overwriting. Always snapshot `temp = dp[j]` first, write explicit `false` on mismatches (clearing stale `true` values from Row `i - 1`), and shift `prevDiag = temp`.

---

## 5. Optimal Java Solutions (Minimal Constant Factors)

### A. 1D Space-Optimized Rolling DP — $\Theta(m \cdot n)$ Time, $\Theta(n)$ Space
```java
class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[] dp = new boolean[n + 1];
        dp[0] = true;
        for (int j = 2; j <= n; j++) {
            if (p.charAt(j - 1) == '*') dp[j] = dp[j - 2];
        }
        for (int i = 1; i <= m; i++) {
            boolean prevDiag = dp[0];
            dp[0] = false;
            char sc = s.charAt(i - 1);
            for (int j = 1; j <= n; j++) {
                boolean temp = dp[j];
                char pc = p.charAt(j - 1);
                if (pc == '*') {
                    char prev = p.charAt(j - 2);
                    dp[j] = dp[j - 2] || ((prev == '.' || prev == sc) && temp);
                } else {
                    dp[j] = (pc == '.' || pc == sc) && prevDiag;
                }
                prevDiag = temp;
            }
        }
        return dp[n];
    }
}
```

### B. Bottom-Up 2D DP — $\Theta(m \cdot n)$ Time, $\Theta(m \cdot n)$ Space
```java
class Solution {
    public boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[][] dp = new boolean[m + 1][n + 1];
        dp[0][0] = true;
        for (int j = 2; j <= n; j++) {
            if (p.charAt(j - 1) == '*') dp[0][j] = dp[0][j - 2];
        }
        for (int i = 1; i <= m; i++) {
            char sc = s.charAt(i - 1);
            for (int j = 1; j <= n; j++) {
                char pc = p.charAt(j - 1);
                if (pc == '*') {
                    char prev = p.charAt(j - 2);
                    dp[i][j] = dp[i][j - 2] || ((prev == '.' || prev == sc) && dp[i - 1][j]);
                } else if (pc == '.' || pc == sc) {
                    dp[i][j] = dp[i - 1][j - 1];
                }
            }
        }
        return dp[m][n];
    }
}
```

### C. Top-Down Memoized DFS (`byte[][]`) — $O(m \cdot n)$ Time, $O(m \cdot n)$ Space
```java
class Solution {
    public boolean isMatch(String s, String p) {
        byte[][] memo = new byte[s.length() + 1][p.length() + 1];
        return dfs(0, 0, s, p, memo);
    }
    private boolean dfs(int i, int j, String s, String p, byte[][] memo) {
        if (memo[i][j] != 0) return memo[i][j] == 1;
        boolean res;
        if (j == p.length()) {
            res = (i == s.length());
        } else {
            boolean first = i < s.length()
                && (p.charAt(j) == '.' || p.charAt(j) == s.charAt(i));
            if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
                res = dfs(i, j + 2, s, p, memo) || (first && dfs(i + 1, j, s, p, memo));
            } else {
                res = first && dfs(i + 1, j + 1, s, p, memo);
            }
        }
        memo[i][j] = (byte) (res ? 1 : -1);
        return res;
    }
}
```

### D. Thompson NFA Simulation — $O(m \cdot k)$ Time, $\Theta(k)$ Space ($k \le n$ Atomic Tokens)
```java
class Solution {
    public boolean isMatch(String s, String p) {
        int n = p.length(), k = 0;
        char[] tok = new char[n];
        boolean[] star = new boolean[n];
        for (int idx = 0; idx < n; idx++) {
            tok[k] = p.charAt(idx);
            if (idx + 1 < n && p.charAt(idx + 1) == '*') { star[k] = true; idx++; }
            k++;
        }
        boolean[] curr = new boolean[k + 1], next = new boolean[k + 1];
        curr[0] = true;
        epsClose(curr, star, k);
        for (int i = 0; i < s.length(); i++) {
            char sc = s.charAt(i); boolean alive = false;
            for (int q = 0; q <= k; q++) next[q] = false;
            for (int q = 0; q < k; q++) {
                if (curr[q] && (tok[q] == '.' || tok[q] == sc)) {
                    next[star[q] ? q : q + 1] = true; alive = true;
                }
            }
            if (!alive) return false;
            epsClose(next, star, k);
            boolean[] swap = curr; curr = next; next = swap;
        }
        return curr[k];
    }
    private void epsClose(boolean[] st, boolean[] star, int k) {
        for (int q = 0; q < k; q++) if (st[q] && star[q]) st[q + 1] = true;
    }
}
```

---

## 6. Mathematical Profile & Constant-Factor Analysis

| Method | Best Time | Average Time | Worst Time | Aux Space | Constant-Factor Highlights |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1D Rolling DP** | $\Theta(m \cdot n)$ | $\Theta(m \cdot n)$ | $\Theta(m \cdot n)$ | $\Theta(n)$ | Single `boolean[n+1]` (≤ 21 B) fits in 1 L1 cache line; zero 2D pointer indirection |
| **Bottom-Up 2D DP** | $\Theta(m \cdot n)$ | $\Theta(m \cdot n)$ | $\Theta(m \cdot n)$ | $\Theta(m \cdot n)$ | JVM zero-init skips mismatch writes; enables exact path backtracking |
| **Top-Down Memo DFS** | $O(\min(m, n))$ | $O(m \cdot n)$ | $O(m \cdot n)$ | $O(m \cdot n)$ | Visits only reachable states + short-circuits `\|\|`; primitive `byte[][]` avoids `Boolean` boxing |
| **Thompson NFA** | $O(k)$ early exit | $O(m \cdot k)$ | $O(m \cdot k)$ | $\Theta(k)$ | Compiles $k \le n$ tokens; exits immediately on empty active set; no `HashSet` allocations |
| **Naive Recursion** | $O(\min(m, n))$ | Exponential | $O(2^{m+n})$ | $O(m + n)$ | Catastrophic backtracking on repeated stars (`a*a*a*a*c`) |

---

## 7. Keyboard Shortcuts & Local Launch

- `Space`: Play / Pause
- `←` / `→`: Step backward / forward
- `1` / `2` / `3` / `4`: Switch between 2D DP, 1D Rolling, Top-Down Memo, and Thompson NFA
- `R`: Reset to step 1
- `End`: Jump to final verdict
- `D`: Roll random valid LC 10 test case
- `S`: Open Input Studio & 12 Curated Edge-Case Presets modal
- `N`: Open Proofs, Recurrences & Telemetry Notes modal
- `V`: Open Animated Video Explainer modal (`video/regex_matching_explainer.mp4`)
- `Esc`: Close open modals (and pause video playback)

```bash
git clone https://github.com/Joshua-Divide/regular-expression-matching.git
cd regular-expression-matching
# Serve locally (recommended for HTML5 video streaming + WebVTT captions)
npx serve .
# Or open index.html directly in any modern browser
# Direct shareable deep-link example:
# index.html#mode=dp2d&s=aab&p=c*a*b
```

---

## 8. Motion Explainer Video (Official Remotion + KaTeX + Kokoro-82M TTS)

The repository includes a **30 fps 1080p 10-act Warm Slate Atelier fluid motion cinema explainer** (`video/regex_matching_explainer.mp4`, ~9m 12s) built natively with official `remotion` (`4.0.550`), real bundled `katex` (`0.19.1`) LaTeX math with strict semantic variable coloring, bundled editorial typography (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`), De Casteljau animated Bezier arrows, `-14 LUFS` normalized Kokoro-82M narration (`am_michael`) + MP3 fallback (`video/narration.mp3`), and WebVTT/SRT subtitles (`video/subtitles.vtt`, `video/subtitles.srt`) — playable right inside the web studio (`V` shortcut):

| Act | Start | Topic & Core Visual Transformation |
| :--- | :--- | :--- |
| **01** | `0:00` | The Problem & Simple Cases — kinetic anchoring (`"aa"/"a"`), star cloning (`"aa"/"a*"`), and independent dots (`"ab"/".*"`) |
| **02** | `0:37` | Atomic `x*` & Why Greedy Fails — physical token fusion (`"c*a*b"`), greedy yield-back rewind (`"aaa"/"a*a"`), and Row-0 cascades |
| **03** | `1:28` | Subtle Examples & Multi-Star Bridges — `"aaca"/"ab*a*c*a"`, full zero-yield (`"aa"/"a*aa"`), `"bbbba"/".*a*a"`, `"abcde"/"a.*c.*e"`, and `"abbc"/"a.*b*c"` |
| **04** | `2:32` | Tricky Edge Cases & Submission Traps — post-EOF `"a"/"ab*c*"`, suffix `"ab"/".*c"`, min-length `"a"/".*..a*"`, and the `"mississippi"` `FALSE ↔ TRUE` flip |
| **05** | `3:35` | Method 1: Naive Recursion Tree — full 15-node hierarchical tree, duplicate equivalence arcs & why it explodes to `824` calls (`O(2^(m+n))`) |
| **06** | `4:26` | Method 2: Top-Down `byte[][]` Memo — `O(1)` cache-hit beam physically collapsing duplicate subtrees (`824 → 61` calls, `60%` skipped) |
| **07** | `5:17` | Method 3: Bottom-Up 2D DP — removing recursion stack, Row-0 skip arches, Star OR-Gate, emerald backtrack beam & row-dependency insight |
| **08** | `6:28` | Method 4: 1D Space-Optimized DP — folding `m + 1` rows into ONE `21 B` L1-cache row, sliding `prevDiag`/`temp` registers & stale `T → F` guard |
| **09** | `7:25` | Method 5: Thompson NFA Automaton — atoms morphing into circular states `q0..q3`, tangent self-loops, traveling stream orb, DP duality & RE2 early exit |
| **10** | `8:22` | All 5 Methods Compared — animated log-scale Backtrack Bomb benchmarks, why every leap improves performance & engineering choice guide |

### Reproducing the Remotion + Kokoro TTS Pipeline
```bash
# 1. Synthesize beat-synced Kokoro-82M narration + timeline.json + .vtt/.srt subtitles
python video/generate_tts.py

# 2. Install official Remotion + KaTeX dependencies and render natively to 1080p MP4
cd video/remotion
npm install
npm run render
```
