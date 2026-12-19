"""
Regular Expression Matching (LC 10) — 7-Scene Motion Visualization Explainer
Architectural Graphite Atelier Aesthetic · 1920x1080 · 30fps
Strict 3-Zone Coordinate Budget (Header / Visual Stage / Takeaway Strip)
"""
from manim import *
import numpy as np

# ─── ARCHITECTURAL GRAPHITE ATELIER PALETTE (1:1 Synced with Web Studio) ───
C_BG      = "#0b0d11"
C_CHROME  = "#101318"
C_SURFACE = "#141820"
C_ELEV    = "#1b212d"
C_INSET   = "#0e1117"
C_LINE    = "#283040"
C_LINE_HI = "#3c475c"

C_INK     = "#f1f3f7"
C_INK2    = "#9ca7ba"
C_INK3    = "#68748a"

C_S       = "#5ca8ff"   # s, m, i — Input string
C_P       = "#e8ab42"   # p, n, j — Pattern
C_DP      = "#2dd4bf"   # dp, prevDiag, temp
C_STAR    = "#b48cff"   # *, x*, 0x skip, epsilon
C_DOT     = "#f0875b"   # ., 1+x eat, firstMatch
C_OK      = "#42c987"   # TRUE / Match / Accept
C_BAD     = "#f06c7a"   # FALSE / Mismatch / Dead
C_NFA     = "#8392ff"   # dfs, NFA states q

F_SANS    = "Segoe UI"
F_SERIF   = "Georgia"
F_MONO    = "Consolas"


class BaseExplainerScene(Scene):
    def setup(self):
        self.camera.background_color = C_BG

    def make_header(self, chapter_num: str, eyebrow: str, title_str: str):
        badge_bg = RoundedRectangle(
            corner_radius=0.08, width=1.18, height=0.40,
            fill_color=C_ELEV, fill_opacity=1.0,
            stroke_color=C_LINE_HI, stroke_width=1.4
        )
        badge_txt = Text(f"LC 10 · {chapter_num}", font=F_MONO, font_size=15, color=C_P, weight=BOLD)
        badge = VGroup(badge_bg, badge_txt).move_to(LEFT * 6.05 + UP * 3.46)

        eb = Text(eyebrow.upper(), font=F_MONO, font_size=13, color=C_INK3, weight=BOLD)
        ttl = Text(title_str, font=F_SANS, font_size=26, color=C_INK, weight=BOLD)
        ttl_group = VGroup(eb, ttl).arrange(DOWN, aligned_edge=LEFT, buff=0.06)
        ttl_group.next_to(badge, RIGHT, buff=0.32).align_to(badge, UP).shift(UP * 0.04)

        chap_pill = RoundedRectangle(
            corner_radius=0.08, width=1.12, height=0.36,
            fill_color=C_SURFACE, fill_opacity=1.0,
            stroke_color=C_LINE, stroke_width=1.2
        )
        chap_txt = Text(f"{chapter_num} / 07", font=F_MONO, font_size=14, color=C_INK2)
        chap = VGroup(chap_pill, chap_txt).move_to(RIGHT * 6.08 + UP * 3.46)

        rule = Line(LEFT * 6.65 + UP * 2.98, RIGHT * 6.65 + UP * 2.98, color=C_LINE, stroke_width=1.4)
        return VGroup(badge, ttl_group, chap, rule)

    def make_takeaway(self, tag: str, tag_color: str, body_markup: str):
        card = RoundedRectangle(
            corner_radius=0.12, width=13.2, height=0.84,
            fill_color=C_SURFACE, fill_opacity=1.0,
            stroke_color=C_LINE_HI, stroke_width=1.4
        ).move_to(DOWN * 3.36)

        pill = RoundedRectangle(
            corner_radius=0.07, width=1.65, height=0.40,
            fill_color=C_ELEV, fill_opacity=1.0,
            stroke_color=tag_color, stroke_width=1.5
        )
        pill_txt = Text(tag, font=F_MONO, font_size=14, color=tag_color, weight=BOLD)
        tag_grp = VGroup(pill, pill_txt).move_to(card.get_left() + RIGHT * 1.06)

        txt = MarkupText(body_markup, font=F_SANS, font_size=19, color=C_INK2)
        if txt.width > 10.6:
            txt.scale_to_fit_width(10.6)
        txt.next_to(tag_grp, RIGHT, buff=0.28).align_to(card, ORIGIN).set_y(card.get_y())
        return VGroup(card, tag_grp, txt)

    def char_tile(self, ch: str, idx_str: str = "", color: str = C_INK, border: str = C_LINE_HI,
                  fill: str = C_SURFACE, w: float = 0.78, h: float = 0.86):
        box = RoundedRectangle(
            corner_radius=0.10, width=w, height=h,
            fill_color=fill, fill_opacity=1.0,
            stroke_color=border, stroke_width=2.0
        )
        val = Text(ch, font=F_MONO, font_size=28, color=color, weight=BOLD)
        if idx_str != "":
            idx = Text(idx_str, font=F_MONO, font_size=12, color=C_INK3)
            idx.move_to(box.get_top() + DOWN * 0.16)
            val.move_to(box.get_center() + DOWN * 0.10)
            return VGroup(box, idx, val)
        val.move_to(box.get_center())
        return VGroup(box, val)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 01 — HOOK, RULES & THE ATOMIC x* QUANTIFIER
# ═══════════════════════════════════════════════════════════════════════════
class Scene01Hook(BaseExplainerScene):
    def construct(self):
        # Architectural title opening
        kicker = Text("LEETCODE 10 · DYNAMIC PROGRAMMING & AUTOMATA", font=F_MONO, font_size=16, color=C_P, weight=BOLD)
        main_title = Text("Regular Expression Matching", font=F_SERIF, font_size=56, color=C_INK)
        sub_title = MarkupText(
            f'Full-string matching with <span fgcolor="{C_DOT}"><b>.</b></span> (any single char) and '
            f'<span fgcolor="{C_STAR}"><b>*</b></span> (zero or more of preceding element)',
            font=F_SANS, font_size=22, color=C_INK2
        )
        hero = VGroup(kicker, main_title, sub_title).arrange(DOWN, buff=0.30).move_to(UP * 0.5)

        # Two crisp rule cards
        c1 = RoundedRectangle(corner_radius=0.12, width=5.6, height=1.25, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_DOT, stroke_width=1.8)
        c1_sym = Text(".", font=F_MONO, font_size=40, color=C_DOT, weight=BOLD).move_to(c1.get_left() + RIGHT * 0.55)
        c1_t1 = Text("Wildcard Dot", font=F_SANS, font_size=20, color=C_INK, weight=BOLD)
        c1_t2 = Text("Matches any 1 character ('a'..'z')", font=F_SANS, font_size=16, color=C_INK2)
        c1_txt = VGroup(c1_t1, c1_t2).arrange(DOWN, aligned_edge=LEFT, buff=0.08).next_to(c1_sym, RIGHT, buff=0.35)
        card1 = VGroup(c1, c1_sym, c1_txt)

        c2 = RoundedRectangle(corner_radius=0.12, width=5.6, height=1.25, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_STAR, stroke_width=1.8)
        c2_sym = Text("x*", font=F_MONO, font_size=34, color=C_STAR, weight=BOLD).move_to(c2.get_left() + RIGHT * 0.62)
        c2_t1 = Text("Atomic Kleene Star", font=F_SANS, font_size=20, color=C_INK, weight=BOLD)
        c2_t2 = Text("0, 1, 2, ... copies of preceding x", font=F_SANS, font_size=16, color=C_INK2)
        c2_txt = VGroup(c2_t1, c2_t2).arrange(DOWN, aligned_edge=LEFT, buff=0.08).next_to(c2_sym, RIGHT, buff=0.30)
        card2 = VGroup(c2, c2_sym, c2_txt)

        cards = VGroup(card1, card2).arrange(RIGHT, buff=0.5).move_to(DOWN * 1.85)

        self.play(FadeIn(kicker, shift=UP * 0.2), Write(main_title), run_time=1.4)
        self.play(FadeIn(sub_title, shift=UP * 0.15), run_time=1.0)
        self.play(FadeIn(card1, shift=UP * 0.2), FadeIn(card2, shift=UP * 0.2), run_time=1.1)
        self.play(Indicate(card1, color=C_DOT, scale_factor=1.04), run_time=1.0)
        self.play(Indicate(card2, color=C_STAR, scale_factor=1.04), run_time=1.0)
        self.wait(1.4)

        # Transition to Atomic Tokenization demonstration
        self.play(FadeOut(hero), FadeOut(cards), run_time=0.7)
        hdr = self.make_header("01", "Fundamental Mental Model", "Why x* Is One Atomic Token — Never a Standalone *")
        self.play(FadeIn(hdr), run_time=0.7)

        # Input string s = "aab"
        s_lbl = MarkupText(f'Input <span fgcolor="{C_S}"><b>s</b></span> = "aab"', font=F_MONO, font_size=21, color=C_INK2)
        s_tiles = VGroup(*[self.char_tile(c, str(i), C_S, C_S, C_SURFACE) for i, c in enumerate("aab")]).arrange(RIGHT, buff=0.14)
        s_row = VGroup(s_lbl, s_tiles).arrange(DOWN, buff=0.22).move_to(LEFT * 3.8 + UP * 1.15)

        # Raw pattern p = "c*a*b"
        p_lbl = MarkupText(f'Pattern <span fgcolor="{C_P}"><b>p</b></span> = "c*a*b"', font=F_MONO, font_size=21, color=C_INK2)
        p_raw = VGroup(*[
            self.char_tile(c, str(i), C_STAR if c == "*" else C_P, C_STAR if c == "*" else C_P, C_SURFACE)
            for i, c in enumerate("c*a*b")
        ]).arrange(RIGHT, buff=0.14)
        p_row = VGroup(p_lbl, p_raw).arrange(DOWN, buff=0.22).move_to(RIGHT * 2.1 + UP * 1.15)

        self.play(FadeIn(s_row, shift=UP * 0.15), FadeIn(p_row, shift=UP * 0.15), run_time=0.9)
        self.wait(0.8)

        # Group c* and a* into dashed atomic capsules
        cap1 = DashedVMobject(
            RoundedRectangle(corner_radius=0.14, width=1.86, height=1.18, stroke_color=C_STAR, stroke_width=2.2),
            num_dashes=22
        ).move_to(VGroup(p_raw[0], p_raw[1]).get_center())
        cap1_lbl = Text("0..∞ copies", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD).next_to(cap1, DOWN, buff=0.12)

        cap2 = DashedVMobject(
            RoundedRectangle(corner_radius=0.14, width=1.86, height=1.18, stroke_color=C_STAR, stroke_width=2.2),
            num_dashes=22
        ).move_to(VGroup(p_raw[2], p_raw[3]).get_center())
        cap2_lbl = Text("0..∞ copies", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD).next_to(cap2, DOWN, buff=0.12)

        cap3_lbl = Text("exact 1×", font=F_MONO, font_size=13, color=C_P, weight=BOLD).next_to(p_raw[4], DOWN, buff=0.26)

        self.play(Create(cap1), FadeIn(cap1_lbl), Create(cap2), FadeIn(cap2_lbl), FadeIn(cap3_lbl), run_time=1.4)
        self.wait(1.6)

        # Show concrete alignment mapping below
        a1 = RoundedRectangle(corner_radius=0.10, width=2.9, height=0.82, fill_color=C_ELEV, fill_opacity=1, stroke_color=C_STAR, stroke_width=1.6)
        a1_t = MarkupText(f'<span fgcolor="{C_STAR}"><b>c*</b></span>  →  <span fgcolor="{C_INK3}">ε (0×)</span>', font=F_MONO, font_size=20, color=C_INK).move_to(a1)
        a2 = RoundedRectangle(corner_radius=0.10, width=3.1, height=0.82, fill_color=C_ELEV, fill_opacity=1, stroke_color=C_OK, stroke_width=1.8)
        a2_t = MarkupText(f'<span fgcolor="{C_STAR}"><b>a*</b></span>  →  <span fgcolor="{C_S}"><b>"aa"</b></span> (2×)', font=F_MONO, font_size=20, color=C_INK).move_to(a2)
        a3 = RoundedRectangle(corner_radius=0.10, width=2.8, height=0.82, fill_color=C_ELEV, fill_opacity=1, stroke_color=C_OK, stroke_width=1.8)
        a3_t = MarkupText(f'<span fgcolor="{C_P}"><b>b</b></span>  →  <span fgcolor="{C_S}"><b>"b"</b></span> (1×)', font=F_MONO, font_size=20, color=C_INK).move_to(a3)
        aligns = VGroup(VGroup(a1, a1_t), VGroup(a2, a2_t), VGroup(a3, a3_t)).arrange(RIGHT, buff=0.32).move_to(DOWN * 1.45)

        take = self.make_takeaway(
            "ANCHORED", C_OK,
            f'Every character of <span fgcolor="{C_S}"><b>s</b></span> must be covered — partial substring matches return <span fgcolor="{C_BAD}"><b>FALSE</b></span>.'
        )
        self.play(LaggedStart(*[FadeIn(x, shift=UP * 0.18) for x in aligns], lag_ratio=0.45), run_time=2.4)
        self.play(FadeIn(take, shift=UP * 0.15), run_time=0.9)
        self.wait(2.8)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 02 — WHY GREEDY FAILS ("aaa" vs "a*a")
# ═══════════════════════════════════════════════════════════════════════════
class Scene02GreedyFail(BaseExplainerScene):
    def construct(self):
        hdr = self.make_header("02", "The Core Pitfall", 'Why Greedy Matching Fails on s = "aaa", p = "a*a"')
        self.play(FadeIn(hdr), run_time=0.6)

        # String tiles
        s_lbl = MarkupText(f'Input <span fgcolor="{C_S}"><b>s</b></span> = "aaa"', font=F_MONO, font_size=22, color=C_INK2)
        s_tiles = VGroup(*[self.char_tile("a", str(i), C_S, C_S, C_SURFACE, w=0.92, h=0.92) for i in range(3)]).arrange(RIGHT, buff=0.22)
        s_grp = VGroup(s_lbl, s_tiles).arrange(DOWN, buff=0.16).move_to(LEFT * 3.1 + UP * 1.72)

        # Pattern tokens
        p_lbl = MarkupText(f'Pattern <span fgcolor="{C_P}"><b>p</b></span> = "a*a"', font=F_MONO, font_size=22, color=C_INK2)
        t_astar = self.char_tile("a*", "tok 0", C_STAR, C_STAR, C_ELEV, w=1.28, h=0.92)
        t_lit   = self.char_tile("a",  "tok 1", C_P,    C_P,    C_ELEV, w=1.08, h=0.92)
        p_tiles = VGroup(t_astar, t_lit).arrange(RIGHT, buff=0.35)
        p_grp = VGroup(p_lbl, p_tiles).arrange(DOWN, buff=0.16).move_to(RIGHT * 3.0 + UP * 1.72)

        self.play(FadeIn(s_grp), FadeIn(p_grp), run_time=0.8)

        # Attempt 1: Greedy consumes ALL 3 'a's
        bad_panel = RoundedRectangle(corner_radius=0.12, width=6.1, height=2.12, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_BAD, stroke_width=1.8).move_to(LEFT * 3.3 + DOWN * 1.38)
        bp_hdr = Text("ATTEMPT 1 · GREEDY (MAX REPEAT)", font=F_MONO, font_size=14, color=C_BAD, weight=BOLD).move_to(bad_panel.get_top() + DOWN * 0.30)
        bp_l1 = MarkupText(f'<span fgcolor="{C_STAR}"><b>a*</b></span> greedily eats all 3 chars → <span fgcolor="{C_S}"><b>"aaa"</b></span>', font=F_SANS, font_size=18, color=C_INK)
        bp_l2 = MarkupText(f'Trailing literal <span fgcolor="{C_P}"><b>a</b></span> sees <span fgcolor="{C_BAD}"><b>EOF (empty!)</b></span>', font=F_SANS, font_size=18, color=C_INK2)
        bp_res = Text("DEAD END — FALSE NEGATIVE!", font=F_MONO, font_size=16, color=C_BAD, weight=BOLD)
        bp_body = VGroup(bp_l1, bp_l2, bp_res).arrange(DOWN, buff=0.16).move_to(bad_panel.get_center() + DOWN * 0.16)

        # Highlight greedy brace over all 3 tiles
        brace_all = Brace(s_tiles, DOWN, color=C_BAD)
        brace_all_txt = Text("a* eats 3×", font=F_MONO, font_size=15, color=C_BAD, weight=BOLD).next_to(brace_all, DOWN, buff=0.06)

        self.play(Create(brace_all), FadeIn(brace_all_txt), run_time=1.0)
        self.play(FadeIn(bad_panel), FadeIn(bp_hdr), Write(bp_l1), run_time=1.2)
        self.wait(1.0)
        self.play(FadeIn(bp_l2), FadeIn(bp_res, scale=1.08), run_time=1.1)
        self.play(Indicate(t_lit, color=C_BAD, scale_factor=1.12), run_time=1.0)
        self.wait(1.6)

        # Attempt 2: DP / NFA keeps BOTH choices alive -> yield 1 'a' back
        brace_two = Brace(VGroup(s_tiles[0], s_tiles[1]), DOWN, color=C_OK)
        brace_two_txt = Text("a* eats 2×", font=F_MONO, font_size=15, color=C_OK, weight=BOLD).next_to(brace_two, DOWN, buff=0.06)
        lit_ring = SurroundingRectangle(s_tiles[2], color=C_P, corner_radius=0.10, buff=0.05, stroke_width=2.5)
        lit_tag = Text("lit 'a'", font=F_MONO, font_size=14, color=C_P, weight=BOLD).next_to(lit_ring, DOWN, buff=0.10)

        ok_panel = RoundedRectangle(corner_radius=0.12, width=6.1, height=2.12, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_OK, stroke_width=1.8).move_to(RIGHT * 3.3 + DOWN * 1.38)
        op_hdr = Text("ATTEMPT 2 · SUPERPOSITION (DP / NFA)", font=F_MONO, font_size=14, color=C_OK, weight=BOLD).move_to(ok_panel.get_top() + DOWN * 0.30)
        op_l1 = MarkupText(f'<span fgcolor="{C_STAR}"><b>a*</b></span> yields 1 char back → <span fgcolor="{C_S}"><b>"aa"</b></span>', font=F_SANS, font_size=18, color=C_INK)
        op_l2 = MarkupText(f'Trailing literal <span fgcolor="{C_P}"><b>a</b></span> consumes final <span fgcolor="{C_S}"><b>"a"</b></span>', font=F_SANS, font_size=18, color=C_INK2)
        op_res = Text("VALID FULL MATCH — TRUE!", font=F_MONO, font_size=16, color=C_OK, weight=BOLD)
        op_body = VGroup(op_l1, op_l2, op_res).arrange(DOWN, buff=0.16).move_to(ok_panel.get_center() + DOWN * 0.16)

        self.play(
            ReplacementTransform(brace_all, brace_two),
            ReplacementTransform(brace_all_txt, brace_two_txt),
            Create(lit_ring), FadeIn(lit_tag),
            run_time=1.3
        )
        self.play(FadeIn(ok_panel), FadeIn(op_hdr), Write(op_l1), run_time=1.2)
        self.wait(0.8)
        self.play(FadeIn(op_l2), FadeIn(op_res, scale=1.08), run_time=1.1)

        take = self.make_takeaway(
            "KEY INSIGHT", C_DP,
            f'Never commit greedily: at every <span fgcolor="{C_STAR}"><b>x*</b></span> we must track <b>BOTH</b> the 0× skip and 1+× consume branches.'
        )
        self.play(FadeIn(take, shift=UP * 0.15), run_time=0.9)
        self.wait(2.8)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 03 — 2D DP MATRIX & ROW-0 EMPTY-STRING STAR CASCADE
# ═══════════════════════════════════════════════════════════════════════════
class Scene03RowZeroDP(BaseExplainerScene):
    def build_dp_grid(self, origin, cell_w=0.94, cell_h=0.68):
        s_hdrs = ["ε", "a", "a", "b"]
        p_hdrs = ["ε", "c", "*", "a", "*", "b"]
        cells = {}
        txts = {}
        grp = VGroup()

        # Column headers
        for j, ch in enumerate(p_hdrs):
            col_c = C_STAR if ch == "*" else (C_INK2 if j == 0 else C_P)
            x = origin[0] + j * (cell_w + 0.08)
            y = origin[1] + cell_h * 0.92
            t = Text(f"{ch}", font=F_MONO, font_size=22, color=col_c, weight=BOLD).move_to([x, y, 0])
            sub = Text(f"j={j}", font=F_MONO, font_size=11, color=C_INK3).next_to(t, UP, buff=0.05)
            grp.add(t, sub)

        # Row headers & cells
        for i, ch in enumerate(s_hdrs):
            row_c = C_INK2 if i == 0 else C_S
            y = origin[1] - i * (cell_h + 0.08)
            rx = origin[0] - cell_w * 0.95
            rt = Text(f"{ch}", font=F_MONO, font_size=22, color=row_c, weight=BOLD).move_to([rx, y, 0])
            rsub = Text(f"i={i}", font=F_MONO, font_size=11, color=C_INK3).next_to(rt, LEFT, buff=0.08)
            grp.add(rt, rsub)

            for j in range(len(p_hdrs)):
                x = origin[0] + j * (cell_w + 0.08)
                rect = RoundedRectangle(
                    corner_radius=0.08, width=cell_w, height=cell_h,
                    fill_color=C_INSET, fill_opacity=1.0,
                    stroke_color=C_LINE, stroke_width=1.4
                ).move_to([x, y, 0])
                lbl = Text("·", font=F_MONO, font_size=20, color=C_INK3).move_to(rect)
                cells[(i, j)] = rect
                txts[(i, j)] = lbl
                grp.add(rect, lbl)

        return grp, cells, txts

    def set_cell(self, cells, txts, i, j, val: bool):
        new_lbl = Text("T" if val else "F", font=F_MONO, font_size=21, color=C_OK if val else C_INK3, weight=BOLD if val else NORMAL).move_to(cells[(i, j)])
        fill = "#12261e" if val else C_SURFACE
        stroke = C_OK if val else C_LINE
        return [
            cells[(i, j)].animate.set_fill(fill, opacity=1.0).set_stroke(stroke, width=2.0 if val else 1.2),
            Transform(txts[(i, j)], new_lbl)
        ]

    def construct(self):
        hdr = self.make_header("03", "Bottom-Up 2D DP", 'State dp[i][j] & The Crucial Row-0 Star Cascade')
        self.play(FadeIn(hdr), run_time=0.6)

        # Left side: DP Matrix; Right side: Spacious Explanation Card
        grid_grp, cells, txts = self.build_dp_grid(origin=np.array([-5.15, 1.35, 0.0]))
        self.play(FadeIn(grid_grp), run_time=0.9)

        # Side explanation card
        info_card = RoundedRectangle(corner_radius=0.12, width=5.55, height=4.45, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_LINE_HI, stroke_width=1.5).move_to(RIGHT * 3.85 + UP * 0.15)
        ic_hdr = Text("STATE DEFINITION & BASE CASES", font=F_MONO, font_size=14, color=C_DP, weight=BOLD).move_to(info_card.get_top() + DOWN * 0.35)
        ic_def = MarkupText(
            f'<span fgcolor="{C_DP}"><b>dp</b></span>[<span fgcolor="{C_S}"><b>i</b></span>][<span fgcolor="{C_P}"><b>j</b></span>] = does '
            f'<span fgcolor="{C_S}"><b>s[0..i)</b></span> match <span fgcolor="{C_P}"><b>p[0..j)</b></span>?',
            font=F_SANS, font_size=18, color=C_INK
        ).next_to(ic_hdr, DOWN, buff=0.28)
        ic_b1 = MarkupText(f'1. <span fgcolor="{C_DP}"><b>dp</b></span>[0][0] = <span fgcolor="{C_OK}"><b>TRUE</b></span>  (ε matches ε)', font=F_SANS, font_size=17, color=C_INK2)
        ic_b2 = MarkupText(f'2. Col 0 (<span fgcolor="{C_S}"><b>i</b></span> ≥ 1) = <span fgcolor="{C_BAD}"><b>FALSE</b></span>  (non-empty vs ε)', font=F_SANS, font_size=17, color=C_INK2)
        ic_b3 = MarkupText(f'3. Row 0 (<span fgcolor="{C_S}"><b>s</b></span> = ε): whenever <span fgcolor="{C_P}"><b>p</b></span>[<span fgcolor="{C_P}"><b>j</b></span>-1] = <span fgcolor="{C_STAR}"><b>*</b></span>,', font=F_SANS, font_size=17, color=C_INK2)
        ic_b4 = MarkupText(f'   copy 2 columns left: <span fgcolor="{C_DP}"><b>dp</b></span>[0][<span fgcolor="{C_P}"><b>j</b></span>] = <span fgcolor="{C_DP}"><b>dp</b></span>[0][<span fgcolor="{C_P}"><b>j</b></span> - 2]', font=F_MONO, font_size=15, color=C_STAR)
        ic_list = VGroup(ic_b1, ic_b2, ic_b3, ic_b4).arrange(DOWN, aligned_edge=LEFT, buff=0.22).next_to(ic_def, DOWN, buff=0.32).align_to(info_card.get_left() + RIGHT * 0.30, LEFT)

        self.play(FadeIn(info_card), FadeIn(ic_hdr), FadeIn(ic_def), run_time=0.8)

        # 1. Seed dp[0][0] = T
        self.play(FadeIn(ic_b1), *self.set_cell(cells, txts, 0, 0, True), run_time=1.1)
        self.wait(1.2)
        # 2. Fill Col 0 = F
        self.play(
            FadeIn(ic_b2),
            *self.set_cell(cells, txts, 1, 0, False),
            *self.set_cell(cells, txts, 2, 0, False),
            *self.set_cell(cells, txts, 3, 0, False),
            run_time=1.3
        )
        self.wait(1.6)

        # 3. Row 0 Star Cascade!
        self.play(FadeIn(ic_b3), FadeIn(ic_b4), run_time=1.1)
        self.play(*self.set_cell(cells, txts, 0, 1, False), run_time=0.65)

        arc1 = CurvedArrow(
            cells[(0, 0)].get_bottom() + DOWN * 0.04,
            cells[(0, 2)].get_bottom() + DOWN * 0.04,
            angle=0.58, color=C_STAR, stroke_width=2.6, tip_length=0.16
        )
        arc1_txt = Text("c* = 0×", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD)
        arc1_pill = RoundedRectangle(corner_radius=0.06, width=arc1_txt.width + 0.22, height=0.28, fill_color=C_BG, fill_opacity=0.95, stroke_color=C_STAR, stroke_width=1.1)
        arc1_lbl = VGroup(arc1_pill, arc1_txt.move_to(arc1_pill)).next_to(arc1, DOWN, buff=0.04)
        self.play(Create(arc1), FadeIn(arc1_lbl), *self.set_cell(cells, txts, 0, 2, True), run_time=1.3)
        self.wait(0.8)
        self.play(*self.set_cell(cells, txts, 0, 3, False), run_time=0.65)

        arc2 = CurvedArrow(
            cells[(0, 2)].get_bottom() + DOWN * 0.04,
            cells[(0, 4)].get_bottom() + DOWN * 0.04,
            angle=0.58, color=C_STAR, stroke_width=2.6, tip_length=0.16
        )
        arc2_txt = Text("a* = 0×", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD)
        arc2_pill = RoundedRectangle(corner_radius=0.06, width=arc2_txt.width + 0.22, height=0.28, fill_color=C_BG, fill_opacity=0.95, stroke_color=C_STAR, stroke_width=1.1)
        arc2_lbl = VGroup(arc2_pill, arc2_txt.move_to(arc2_pill)).next_to(arc2, DOWN, buff=0.04)
        self.play(Create(arc2), FadeIn(arc2_lbl), *self.set_cell(cells, txts, 0, 4, True), run_time=1.3)
        self.play(*self.set_cell(cells, txts, 0, 5, False), run_time=0.65)

        take = self.make_takeaway(
            "ROW 0 TRAP", C_STAR,
            f'Row 0 is <b>NOT</b> all false! Chained stars like <span fgcolor="{C_STAR}"><b>c*a*</b></span> propagate <span fgcolor="{C_OK}"><b>TRUE</b></span> across empty prefixes via j - 2.'
        )
        self.play(FadeIn(take, shift=UP * 0.15), run_time=0.9)
        self.wait(2.8)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 04 — THE TWO KLEENE STAR ARROWS (0× SKIP & 1+× EAT) + WINNING PATH
# ═══════════════════════════════════════════════════════════════════════════
class Scene04StarTransitions(Scene03RowZeroDP):
    def construct(self):
        hdr = self.make_header("04", "Core Recurrence & Proof", 'The Kleene Star OR-Gate (0× Skip || 1+× Eat) & Winning Path')
        self.play(FadeIn(hdr), run_time=0.6)

        grid_grp, cells, txts = self.build_dp_grid(origin=np.array([-5.15, 1.35, 0.0]))
        # Pre-populate Row 0 and Col 0 instantaneously
        dp_truth = [
            [True,  False, True,  False, True,  False],
            [False, False, False, True,  True,  False],
            [False, False, False, False, True,  False],
            [False, False, False, False, False, True ]
        ]
        for j in range(6):
            v = dp_truth[0][j]
            cells[(0, j)].set_fill("#12261e" if v else C_SURFACE, opacity=1).set_stroke(C_OK if v else C_LINE, width=2.0 if v else 1.2)
            txts[(0, j)].become(Text("T" if v else "F", font=F_MONO, font_size=21, color=C_OK if v else C_INK3, weight=BOLD if v else NORMAL).move_to(cells[(0, j)]))
        for i in range(1, 4):
            cells[(i, 0)].set_fill(C_SURFACE, opacity=1).set_stroke(C_LINE, width=1.2)
            txts[(i, 0)].become(Text("F", font=F_MONO, font_size=21, color=C_INK3).move_to(cells[(i, 0)]))

        self.play(FadeIn(grid_grp), run_time=0.7)

        # Fill Row 1 up to j=3
        self.play(
            *self.set_cell(cells, txts, 1, 1, False),
            *self.set_cell(cells, txts, 1, 2, False),
            *self.set_cell(cells, txts, 1, 3, True),
            run_time=0.8
        )

        # Spotlight on dp[1][4] ("a" vs "c*a*")!
        focus_ring = SurroundingRectangle(cells[(1, 4)], color=C_INK, corner_radius=0.09, buff=0.04, stroke_width=2.5)
        gate_card = RoundedRectangle(corner_radius=0.12, width=5.55, height=4.45, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_LINE_HI, stroke_width=1.5).move_to(RIGHT * 3.85 + UP * 0.15)
        gh = Text('LIVE OR-GATE · dp[1][4]  ("a" vs "c*a*")', font=F_MONO, font_size=14, color=C_STAR, weight=BOLD).move_to(gate_card.get_top() + DOWN * 0.34)

        bA = RoundedRectangle(corner_radius=0.09, width=4.95, height=1.18, fill_color=C_ELEV, fill_opacity=1, stroke_color=C_STAR, stroke_width=1.6)
        bA_t1 = Text("BRANCH A · 0× SKIP (DROP a*)", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD)
        bA_t2 = MarkupText(f'Read 2 left: <span fgcolor="{C_DP}"><b>dp</b></span>[1][2] = <span fgcolor="{C_BAD}"><b>FALSE</b></span>', font=F_SANS, font_size=17, color=C_INK)
        bA_grp = VGroup(bA, VGroup(bA_t1, bA_t2).arrange(DOWN, aligned_edge=LEFT, buff=0.10).move_to(bA))

        bB = RoundedRectangle(corner_radius=0.09, width=4.95, height=1.32, fill_color="#13261f", fill_opacity=1, stroke_color=C_DOT, stroke_width=1.8)
        bB_t1 = Text("BRANCH B · 1+× EAT ('a' == 'a')", font=F_MONO, font_size=13, color=C_DOT, weight=BOLD)
        bB_t2 = MarkupText(f'Cell above: <span fgcolor="{C_DP}"><b>dp</b></span>[0][4] = <span fgcolor="{C_OK}"><b>TRUE</b></span>', font=F_SANS, font_size=17, color=C_INK)
        bB_grp = VGroup(bB, VGroup(bB_t1, bB_t2).arrange(DOWN, aligned_edge=LEFT, buff=0.10).move_to(bB))

        bRes = RoundedRectangle(corner_radius=0.09, width=4.95, height=0.68, fill_color="#12261e", fill_opacity=1, stroke_color=C_OK, stroke_width=1.8)
        bRes_t = MarkupText(f'OR-Gate: <span fgcolor="{C_BAD}">F</span> || <span fgcolor="{C_OK}"><b>T</b></span>  →  <span fgcolor="{C_OK}"><b>dp[1][4] = TRUE</b></span>', font=F_MONO, font_size=16, color=C_INK).move_to(bRes)
        bRes_grp = VGroup(bRes, bRes_t)

        gate_stack = VGroup(bA_grp, bB_grp, bRes_grp).arrange(DOWN, buff=0.20).next_to(gh, DOWN, buff=0.24)

        self.play(Create(focus_ring), FadeIn(gate_card), FadeIn(gh), run_time=0.7)

        # Draw 0x skip dashed violet arc + 1+x eat solid coral vertical arrow
        arr_zero = CurvedArrow(
            cells[(1, 2)].get_bottom() + DOWN * 0.04,
            cells[(1, 4)].get_bottom() + DOWN * 0.04,
            angle=0.56, color=C_STAR, stroke_width=2.2, tip_length=0.15
        )
        arr_zero_d = DashedVMobject(arr_zero, num_dashes=16)
        self.play(FadeIn(bA_grp), Create(arr_zero_d), run_time=1.3)
        self.wait(1.4)

        arr_eat = Arrow(
            cells[(0, 4)].get_bottom() + UP * 0.04,
            cells[(1, 4)].get_top() + DOWN * 0.04,
            buff=0.02, color=C_DOT, stroke_width=3.2, tip_length=0.16
        )
        self.play(FadeIn(bB_grp), GrowArrow(arr_eat), run_time=1.3)
        self.wait(1.4)
        self.play(FadeIn(bRes_grp), *self.set_cell(cells, txts, 1, 4, True), run_time=1.1)
        self.wait(1.3)

        # Clean arrows and complete remaining cells
        self.play(FadeOut(arr_zero_d), FadeOut(arr_eat), FadeOut(focus_ring), run_time=0.5)
        self.play(
            *self.set_cell(cells, txts, 1, 5, False),
            *self.set_cell(cells, txts, 2, 1, False),
            *self.set_cell(cells, txts, 2, 2, False),
            *self.set_cell(cells, txts, 2, 3, False),
            *self.set_cell(cells, txts, 2, 4, True),
            *self.set_cell(cells, txts, 2, 5, False),
            run_time=1.3
        )
        self.play(
            *self.set_cell(cells, txts, 3, 1, False),
            *self.set_cell(cells, txts, 3, 2, False),
            *self.set_cell(cells, txts, 3, 3, False),
            *self.set_cell(cells, txts, 3, 4, False),
            *self.set_cell(cells, txts, 3, 5, True),
            run_time=1.3
        )

        # Trace glowing emerald winning backtrack path!
        win_pts = [(0, 0), (0, 2), (0, 4), (1, 4), (2, 4), (3, 5)]
        win_arrows = VGroup()
        for k in range(len(win_pts) - 1):
            r1, c1 = win_pts[k]
            r2, c2 = win_pts[k + 1]
            if r1 == r2:
                a = CurvedArrow(cells[(r1, c1)].get_top(), cells[(r2, c2)].get_top(), angle=-0.52, color=C_OK, stroke_width=2.8, tip_length=0.14)
            else:
                a = Arrow(cells[(r1, c1)].get_center(), cells[(r2, c2)].get_center(), buff=0.22, color=C_OK, stroke_width=2.8, tip_length=0.14)
            win_arrows.add(a)

        self.play(LaggedStart(*[Create(a) for a in win_arrows], lag_ratio=0.25), run_time=2.0)

        take = self.make_takeaway(
            "VERIFIED", C_OK,
            f'Winning path <span fgcolor="{C_OK}"><b>(0,0) → (0,2) → (0,4) → (1,4) → (2,4) → (3,5)</b></span> proves c*→ε, a*→"aa", b→"b" in Θ(m·n).'
        )
        self.play(FadeIn(take, shift=UP * 0.15), run_time=0.9)
        self.wait(2.8)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 05 — 1D ROLLING DP (O(N) SPACE WITH prevDiag & temp)
# ═══════════════════════════════════════════════════════════════════════════
class Scene05Rolling1D(BaseExplainerScene):
    def construct(self):
        hdr = self.make_header("05", "Space Optimization · O(n)", "Collapsing 2D DP Into One Row Using prevDiag & temp")
        self.play(FadeIn(hdr), run_time=0.6)

        p_hdrs = ["0:ε", "1:c", "2:*", "3:a", "4:*", "5:b"]
        row_prev = [False, False, False, True, True, False]  # Row 1 ('a')
        row_curr = [False, False, False, False, True, False] # Row 2 ('a')

        # Ghost Row (Row i - 1) above Live Row (Row i)
        g_lbl = Text("GHOST ROW i - 1 (NOT IN MEMORY)", font=F_MONO, font_size=13, color=C_INK3, weight=BOLD)
        g_cells = VGroup()
        for j, (h, v) in enumerate(zip(p_hdrs, row_prev)):
            c = self.char_tile("T" if v else "F", h, C_OK if v else C_INK3, C_OK if v else C_LINE, C_INSET, w=1.08, h=0.82)
            c.set_opacity(0.65)
            g_cells.add(c)
        g_cells.arrange(RIGHT, buff=0.18)
        g_grp = VGroup(g_lbl, g_cells).arrange(DOWN, aligned_edge=LEFT, buff=0.14).move_to(LEFT * 2.4 + UP * 1.82)

        l_lbl = Text("LIVE IN-PLACE dp[0..n]  (Row i = 2, sc = 'a')", font=F_MONO, font_size=13, color=C_DP, weight=BOLD)
        l_cells = VGroup()
        for j, h in enumerate(p_hdrs):
            # Snapshot mid-row right at j = 3 (left 0..2 = new row, 3..5 = still old row)
            v = row_curr[j] if j < 3 else row_prev[j]
            zone_col = C_DP if j < 3 else C_P
            c = self.char_tile("T" if v else "F", h, C_OK if v else C_INK3, zone_col, "#12261e" if v else C_SURFACE, w=1.08, h=0.92)
            l_cells.add(c)
        l_cells.arrange(RIGHT, buff=0.18)
        l_lbl.next_to(l_cells, DOWN, buff=0.16).align_to(l_cells, LEFT)
        l_grp = VGroup(l_cells, l_lbl).move_to(LEFT * 2.4 + DOWN * 0.30)

        # Register Tray on the right
        r1 = RoundedRectangle(corner_radius=0.10, width=3.85, height=1.22, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_DP, stroke_width=1.8)
        r1_h = Text("prevDiag = dp[i-1][j-1]", font=F_MONO, font_size=13, color=C_DP, weight=BOLD)
        r1_v = Text("FALSE", font=F_MONO, font_size=24, color=C_BAD, weight=BOLD)
        reg1 = VGroup(r1, VGroup(r1_h, r1_v).arrange(DOWN, buff=0.12).move_to(r1))

        r2 = RoundedRectangle(corner_radius=0.10, width=3.85, height=1.22, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_DOT, stroke_width=1.8)
        r2_h = Text("temp = old dp[i-1][j]", font=F_MONO, font_size=13, color=C_DOT, weight=BOLD)
        r2_v = Text("TRUE", font=F_MONO, font_size=24, color=C_OK, weight=BOLD)
        reg2 = VGroup(r2, VGroup(r2_h, r2_v).arrange(DOWN, buff=0.12).move_to(r2))

        r3 = RoundedRectangle(corner_radius=0.10, width=3.85, height=1.22, fill_color="#291419", fill_opacity=1, stroke_color=C_BAD, stroke_width=1.8)
        r3_h = Text("OVERWRITE SAFETY", font=F_MONO, font_size=13, color=C_BAD, weight=BOLD)
        r3_v = Text("CLEARED T → F!", font=F_MONO, font_size=20, color=C_BAD, weight=BOLD)
        reg3 = VGroup(r3, VGroup(r3_h, r3_v).arrange(DOWN, buff=0.12).move_to(r3))

        regs = VGroup(reg1, reg2, reg3).arrange(DOWN, buff=0.22).move_to(RIGHT * 4.55 + UP * 0.45)

        self.play(FadeIn(g_grp), FadeIn(l_grp), run_time=1.2)
        self.wait(1.4)
        self.play(FadeIn(reg1, shift=LEFT * 0.2), FadeIn(reg2, shift=LEFT * 0.2), run_time=1.2)
        self.wait(1.2)

        # Step A: Highlight j=3 stale T->F overwrite using prevDiag
        ring3 = SurroundingRectangle(l_cells[3], color=C_BAD, corner_radius=0.10, buff=0.05, stroke_width=2.5)
        arr_diag = Arrow(g_cells[2].get_bottom(), l_cells[3].get_top(), buff=0.06, color=C_DP, stroke_width=2.6, tip_length=0.15)
        self.play(Create(ring3), GrowArrow(arr_diag), FadeIn(reg3, scale=1.06), run_time=1.2)

        # Overwrite l_cells[3] T -> F!
        new_c3 = self.char_tile("F", "3:a", C_BAD, C_DP, "#291419", w=1.08, h=0.92).move_to(l_cells[3])
        self.play(Transform(l_cells[3], new_c3), run_time=1.0)
        self.wait(1.6)

        # Step B: Advance to j=4 ('*') -> show BOTH dp[j-2] (new row) AND temp (old row)
        ring4 = SurroundingRectangle(l_cells[4], color=C_OK, corner_radius=0.10, buff=0.05, stroke_width=2.5)
        arr_up = Arrow(g_cells[4].get_bottom(), l_cells[4].get_top(), buff=0.06, color=C_DOT, stroke_width=2.8, tip_length=0.15)
        arr_z  = CurvedArrow(l_cells[2].get_top() + UP * 0.04, l_cells[4].get_top() + UP * 0.04, angle=-0.52, color=C_STAR, stroke_width=2.4, tip_length=0.15)
        arr_zd = DashedVMobject(arr_z, num_dashes=16)

        self.play(
            ReplacementTransform(ring3, ring4),
            FadeOut(arr_diag),
            GrowArrow(arr_up), Create(arr_zd),
            run_time=1.3
        )
        self.wait(1.4)

        # Space gauge pill
        gauge = RoundedRectangle(corner_radius=0.09, width=7.2, height=0.64, fill_color=C_ELEV, fill_opacity=1, stroke_color=C_OK, stroke_width=1.5).move_to(LEFT * 2.4 + DOWN * 1.98)
        g_txt = MarkupText(
            f'Peak Memory: <span fgcolor="{C_OK}"><b>n + 1 bytes + 2 scalars</b></span>  (≤ 21 B fits in 1 L1 cache line!)',
            font=F_MONO, font_size=16, color=C_INK
        ).move_to(gauge)
        self.play(FadeIn(VGroup(gauge, g_txt), shift=UP * 0.15), run_time=1.0)

        take = self.make_takeaway(
            "1D SAFETY", C_DP,
            f'Always save <span fgcolor="{C_DOT}"><b>temp = dp[j]</b></span> first, overwrite mismatches with <span fgcolor="{C_BAD}"><b>false</b></span>, then shift <span fgcolor="{C_DP}"><b>prevDiag = temp</b></span>.'
        )
        self.play(FadeIn(take, shift=UP * 0.15), run_time=0.9)
        self.wait(2.8)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 06 — TOP-DOWN MEMOIZATION VS EXPONENTIAL BACKTRACK BOMB
# ═══════════════════════════════════════════════════════════════════════════
class Scene06MemoVsNaive(BaseExplainerScene):
    def construct(self):
        hdr = self.make_header("06", "Catastrophic Backtracking", 'Why Naive Recursion Explodes vs. O(m·n) Memoization')
        self.play(FadeIn(hdr), run_time=0.6)

        # Left Panel: Naive Exponential Blowup
        lp = RoundedRectangle(corner_radius=0.12, width=6.2, height=4.75, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_BAD, stroke_width=1.6).move_to(LEFT * 3.35 + UP * 0.1)
        lh = Text("NAIVE RECURSION · O(2^(m + n))", font=F_MONO, font_size=14, color=C_BAD, weight=BOLD).move_to(lp.get_top() + DOWN * 0.34)
        lsub = MarkupText(f'Input: <span fgcolor="{C_S}"><b>"aaaaaaab"</b></span> vs <span fgcolor="{C_P}"><b>"a*a*a*a*c"</b></span>', font=F_MONO, font_size=14, color=C_INK2).next_to(lh, DOWN, buff=0.12)

        # Mini binary explosion tree
        n_nodes = VGroup()
        n_edges = VGroup()
        levels = [
            [(0.0, 1.15, "(0,0)")],
            [(-1.45, 0.30, "(0,2)"), (1.45, 0.30, "(1,0)")],
            [(-2.15, -0.55, "(0,4)"), (-0.75, -0.55, "(1,2)"), (0.75, -0.55, "(1,2)"), (2.15, -0.55, "(2,0)")],
            [(-2.5, -1.38, "..."), (-1.8, -1.38, "(1,4)"), (-1.1, -1.38, "(1,4)"), (-0.4, -1.38, "(2,2)"),
             (0.4, -1.38, "(1,4)"), (1.1, -1.38, "(2,2)"), (1.8, -1.38, "(2,2)"), (2.5, -1.38, "...")]
        ]
        cx_l = lp.get_center()[0]
        pos_l = []
        for r_idx, row in enumerate(levels):
            row_pts = []
            for dx, dy, txt in row:
                pt = np.array([cx_l + dx, dy, 0])
                row_pts.append(pt)
                is_dup = txt in ("(1,2)", "(1,4)", "(2,2)")
                nd_r = RoundedRectangle(corner_radius=0.07, width=0.64 if r_idx == 3 else 0.92, height=0.38,
                                        fill_color="#2a1319" if is_dup else C_ELEV, fill_opacity=1,
                                        stroke_color=C_BAD if is_dup else C_LINE_HI, stroke_width=1.5).move_to(pt)
                nd_t = Text(txt, font=F_MONO, font_size=11 if r_idx == 3 else 13, color=C_BAD if is_dup else C_INK).move_to(pt)
                n_nodes.add(VGroup(nd_r, nd_t))
            pos_l.append(row_pts)
        for r_idx in range(len(pos_l) - 1):
            for c_idx, p1 in enumerate(pos_l[r_idx]):
                for child_i in (2 * c_idx, 2 * c_idx + 1):
                    p2 = pos_l[r_idx + 1][child_i]
                    n_edges.add(Line(p1 + DOWN * 0.19, p2 + UP * 0.19, color=C_BAD, stroke_width=1.2, stroke_opacity=0.65))

        l_stat = Text("824+ redundant calls (grows exponentially!)", font=F_MONO, font_size=14, color=C_BAD, weight=BOLD).move_to(lp.get_bottom() + UP * 0.34)

        # Right Panel: Memoized DFS + Bar Chart Comparison
        rp = RoundedRectangle(corner_radius=0.12, width=6.2, height=4.75, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_STAR, stroke_width=1.6).move_to(RIGHT * 3.35 + UP * 0.1)
        rh = Text("TOP-DOWN MEMO · O(m · n) + CACHE HITS", font=F_MONO, font_size=14, color=C_STAR, weight=BOLD).move_to(rp.get_top() + DOWN * 0.34)
        rsub = MarkupText(f'Primitive <span fgcolor="{C_DP}"><b>byte[][] memo</b></span>  (0 = ·,  +1 = T,  -1 = F)', font=F_MONO, font_size=14, color=C_INK2).next_to(rh, DOWN, buff=0.12)

        # Pruned DAG with Violet CACHE HIT badge
        cx_r = rp.get_center()[0]
        m0 = np.array([cx_r, 1.05, 0])
        m1 = np.array([cx_r - 1.35, 0.22, 0])
        m2 = np.array([cx_r + 1.35, 0.22, 0])
        m3 = np.array([cx_r - 0.15, -0.62, 0])
        m_hit = np.array([cx_r + 1.65, -0.62, 0])

        def mk_node(pt, lbl, col, bg=C_ELEV):
            b = RoundedRectangle(corner_radius=0.08, width=1.18, height=0.44, fill_color=bg, fill_opacity=1, stroke_color=col, stroke_width=1.8).move_to(pt)
            t = Text(lbl, font=F_MONO, font_size=14, color=col, weight=BOLD).move_to(pt)
            return VGroup(b, t)

        mn0 = mk_node(m0, "(0,0)", C_NFA)
        mn1 = mk_node(m1, "(0,2)", C_DP)
        mn2 = mk_node(m2, "(1,0)", C_DP)
        mn3 = mk_node(m3, "(1,2) -1", C_OK, "#13221c")
        mnh = mk_node(m_hit, "CACHE HIT", C_STAR, "#1d1430")

        me1 = Arrow(m0 + DOWN * 0.22, m1 + UP * 0.22, buff=0.03, color=C_STAR, stroke_width=1.8, tip_length=0.12)
        me2 = Arrow(m0 + DOWN * 0.22, m2 + UP * 0.22, buff=0.03, color=C_DOT, stroke_width=1.8, tip_length=0.12)
        me3 = Arrow(m1 + DOWN * 0.22, m3 + UP * 0.22, buff=0.03, color=C_DP, stroke_width=1.8, tip_length=0.12)
        me4 = DashedVMobject(Arrow(m2 + DOWN * 0.22, m_hit + UP * 0.22, buff=0.03, color=C_STAR, stroke_width=2.0, tip_length=0.12), num_dashes=10)
        me_jump = DashedVMobject(CurvedArrow(m_hit + LEFT * 0.58, m3 + RIGHT * 0.58, angle=0.35, color=C_STAR, stroke_width=1.8, tip_length=0.12), num_dashes=10)

        # Compact live bar contrast at bottom of right panel (fixed Y + X alignment!)
        b_bg1 = RoundedRectangle(corner_radius=0.04, width=3.8, height=0.24, fill_color=C_INSET, fill_opacity=1, stroke_color=C_LINE, stroke_width=1).move_to([cx_r + 0.55, -1.38, 0])
        b_f1  = RoundedRectangle(corner_radius=0.04, width=3.8, height=0.24, fill_color=C_BAD, fill_opacity=1, stroke_width=0).move_to(b_bg1).align_to(b_bg1, LEFT)
        b_t1  = Text("Naive: 824", font=F_MONO, font_size=13, color=C_BAD, weight=BOLD).next_to(b_bg1, LEFT, buff=0.18)

        b_bg2 = RoundedRectangle(corner_radius=0.04, width=3.8, height=0.24, fill_color=C_INSET, fill_opacity=1, stroke_color=C_LINE, stroke_width=1).move_to([cx_r + 0.55, -1.80, 0])
        b_f2  = RoundedRectangle(corner_radius=0.04, width=0.48, height=0.24, fill_color=C_STAR, fill_opacity=1, stroke_width=0).move_to(b_bg2).align_to(b_bg2, LEFT)
        b_t2  = Text("Memo:   61", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD).next_to(b_bg2, LEFT, buff=0.18)

        self.play(FadeIn(lp), FadeIn(lh), FadeIn(lsub), run_time=0.9)
        self.play(Create(n_edges), LaggedStart(*[FadeIn(nd, scale=0.85) for nd in n_nodes], lag_ratio=0.08), run_time=2.2)
        self.play(FadeIn(l_stat), run_time=0.8)
        self.wait(1.6)

        self.play(FadeIn(rp), FadeIn(rh), FadeIn(rsub), run_time=0.9)
        self.play(
            FadeIn(mn0), GrowArrow(me1), FadeIn(mn1), GrowArrow(me2), FadeIn(mn2),
            GrowArrow(me3), FadeIn(mn3), run_time=1.5
        )
        self.wait(1.0)
        self.play(Create(me4), FadeIn(mnh, scale=1.12), Create(me_jump), run_time=1.3)
        self.play(Indicate(mnh, color=C_STAR, scale_factor=1.10), run_time=0.9)
        self.play(
            FadeIn(b_t1), FadeIn(b_bg1), GrowFromEdge(b_f1, LEFT),
            FadeIn(b_t2), FadeIn(b_bg2), GrowFromEdge(b_f2, LEFT),
            run_time=1.4
        )

        take = self.make_takeaway(
            "LAZY PRUNING", C_STAR,
            f'Memoizing each (<span fgcolor="{C_S}"><b>i</b></span>, <span fgcolor="{C_P}"><b>j</b></span>) suffix collapses exponential trees into ≤ (m+1)(n+1) states — skipping unreachable cells entirely.'
        )
        self.play(FadeIn(take, shift=UP * 0.15), run_time=0.9)
        self.wait(2.8)


# ═══════════════════════════════════════════════════════════════════════════
# SCENE 07 — THOMPSON NFA PARALLEL AUTOMATON & FINAL SUMMARY
# ═══════════════════════════════════════════════════════════════════════════
class Scene07ThompsonNFA(BaseExplainerScene):
    def construct(self):
        hdr = self.make_header("07", "Automata Equivalence · O(m·k)", 'Thompson NFA Parallel State Simulation on p = "c*a*b"')
        self.play(FadeIn(hdr), run_time=0.6)

        # Build 4-state NFA: q0 --(c self, eps)--> q1 --(a self, eps)--> q2 --(b)--> q3 (ACCEPT)
        xs = [-4.2, -1.4, 1.4, 4.2]
        cy = 0.65
        R = 0.48
        circles = []
        rings = []
        q_labels = []
        sub_labels = ["c*", "a*", "b", "ACCEPT"]

        nfa_grp = VGroup()
        # Start arrow
        st_arr = Arrow([xs[0] - 1.55, cy, 0], [xs[0] - R - 0.08, cy, 0], buff=0, color=C_NFA, stroke_width=2.4, tip_length=0.16)
        st_lbl = Text("START", font=F_MONO, font_size=14, color=C_NFA, weight=BOLD).next_to(st_arr, UP, buff=0.08)
        nfa_grp.add(st_arr, st_lbl)

        for idx, x in enumerate(xs):
            is_acc = idx == 3
            circ = Circle(radius=R, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_OK if is_acc else C_LINE_HI, stroke_width=2.5).move_to([x, cy, 0])
            halo = Circle(radius=R + 0.11, fill_opacity=0, stroke_color=C_NFA, stroke_width=2.2, stroke_opacity=0).move_to([x, cy, 0])
            txt = Text(f"q{idx}", font=F_MONO, font_size=20, color=C_OK if is_acc else C_INK, weight=BOLD).move_to([x, cy, 0])
            sub = Text(sub_labels[idx], font=F_MONO, font_size=14, color=C_OK if is_acc else (C_STAR if idx < 2 else C_P), weight=BOLD).move_to([x, cy - R - 0.34, 0])
            circles.append(circ)
            rings.append(halo)
            q_labels.append(txt)
            nfa_grp.add(halo, circ, txt, sub)
            if is_acc:
                inner_acc = Circle(radius=R - 0.09, fill_opacity=0, stroke_color=C_OK, stroke_width=1.6).move_to([x, cy, 0])
                nfa_grp.add(inner_acc)

        # Self-loops on q0 ('c') and q1 ('a') — tall clean CubicBezier directly meeting label pill
        def make_loop(x, ch):
            arc = CubicBezier(
                [x - 0.22, cy + R - 0.02, 0],
                [x - 0.68, cy + R + 1.05, 0],
                [x + 0.68, cy + R + 1.05, 0],
                [x + 0.22, cy + R + 0.04, 0],
                color=C_P, stroke_width=2.4
            )
            tip = Triangle(fill_color=C_P, fill_opacity=1, stroke_width=0).scale(0.085).rotate(-2.15).move_to([x + 0.22, cy + R + 0.05, 0])
            pill = RoundedRectangle(corner_radius=0.06, width=0.48, height=0.34, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_P, stroke_width=1.6).move_to([x, cy + R + 0.86, 0])
            lbl = Text(ch, font=F_MONO, font_size=16, color=C_P, weight=BOLD).move_to(pill)
            return VGroup(arc, tip, pill, lbl)

        loop0 = make_loop(xs[0], "c")
        loop1 = make_loop(xs[1], "a")

        # Dashed epsilon arcs q0->q1 and q1->q2
        eps01 = DashedVMobject(Arrow([xs[0] + R + 0.04, cy, 0], [xs[1] - R - 0.06, cy, 0], buff=0, color=C_STAR, stroke_width=2.4, tip_length=0.15), num_dashes=10)
        eps01_t = Text("ε (0×)", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD).move_to([(xs[0] + xs[1]) / 2, cy - 0.32, 0])
        eps12 = DashedVMobject(Arrow([xs[1] + R + 0.04, cy, 0], [xs[2] - R - 0.06, cy, 0], buff=0, color=C_STAR, stroke_width=2.4, tip_length=0.15), num_dashes=10)
        eps12_t = Text("ε (0×)", font=F_MONO, font_size=13, color=C_STAR, weight=BOLD).move_to([(xs[1] + xs[2]) / 2, cy - 0.32, 0])

        # Forward 'b' edge q2->q3
        edge_b = Arrow([xs[2] + R + 0.04, cy, 0], [xs[3] - R - 0.06, cy, 0], buff=0, color=C_P, stroke_width=2.5, tip_length=0.15)
        edge_b_p = RoundedRectangle(corner_radius=0.06, width=0.46, height=0.34, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_P, stroke_width=1.5).move_to([(xs[2] + xs[3]) / 2, cy + 0.36, 0])
        edge_b_t = Text("b", font=F_MONO, font_size=16, color=C_P, weight=BOLD).move_to(edge_b_p)

        nfa_grp.add(loop0, loop1, eps01, eps01_t, eps12, eps12_t, edge_b, edge_b_p, edge_b_t)
        self.play(FadeIn(nfa_grp), run_time=1.0)

        # Live Status Strip below NFA
        status_bg = RoundedRectangle(corner_radius=0.10, width=10.6, height=0.92, fill_color=C_SURFACE, fill_opacity=1, stroke_color=C_LINE_HI, stroke_width=1.5).move_to(DOWN * 1.65)
        status_txt = MarkupText(
            f'Initial ε-Closure: <span fgcolor="{C_NFA}"><b>curr</b></span> = <span fgcolor="{C_STAR}"><b>{{q0, q1, q2}}</b></span>   (matches Row 0 of 2D DP!)',
            font=F_MONO, font_size=18, color=C_INK
        ).move_to(status_bg)

        def activate(active_idxs, col=C_NFA):
            anims = []
            for idx in range(4):
                on = idx in active_idxs
                sc = C_OK if (on and idx == 3) else (col if on else (C_OK if idx == 3 else C_LINE_HI))
                anims.append(circles[idx].animate.set_stroke(sc, width=3.2 if on else 2.0).set_fill(C_ELEV if on else C_SURFACE, opacity=1))
                anims.append(rings[idx].animate.set_stroke(sc, opacity=0.75 if on else 0.0))
            return anims

        # 1. Initial epsilon closure -> {q0, q1, q2}
        self.play(FadeIn(status_bg), FadeIn(status_txt), *activate([0, 1, 2], C_STAR), run_time=1.3)
        self.wait(2.0)

        # 2. Read 'a' -> q1 loops on 'a', ε-closure gives {q1, q2}
        st2 = MarkupText(
            f'Read <span fgcolor="{C_S}"><b>s[0] = "a"</b></span>  →  q1 loops on "a" + ε-close  →  <span fgcolor="{C_NFA}"><b>curr = {{q1, q2}}</b></span>',
            font=F_MONO, font_size=18, color=C_INK
        ).move_to(status_bg)
        self.play(Indicate(loop1, color=C_DOT, scale_factor=1.12), Transform(status_txt, st2), *activate([1, 2], C_NFA), run_time=1.4)
        self.wait(1.6)

        # 3. Read 'a' -> q1 loops again, {q1, q2}
        st3 = MarkupText(
            f'Read <span fgcolor="{C_S}"><b>s[1] = "a"</b></span>  →  q1 loops again + ε-close  →  <span fgcolor="{C_NFA}"><b>curr = {{q1, q2}}</b></span>',
            font=F_MONO, font_size=18, color=C_INK
        ).move_to(status_bg)
        self.play(Indicate(loop1, color=C_DOT, scale_factor=1.12), Transform(status_txt, st3), run_time=1.3)
        self.wait(1.6)

        # 4. Read 'b' -> q2 advances to q3 (ACCEPT!)
        st4 = MarkupText(
            f'Read <span fgcolor="{C_S}"><b>s[2] = "b"</b></span>  →  q2 advances to <span fgcolor="{C_OK}"><b>q3 (ACCEPT)</b></span>  →  <span fgcolor="{C_OK}"><b>RETURN TRUE!</b></span>',
            font=F_MONO, font_size=18, color=C_INK
        ).move_to(status_bg)
        self.play(
            Indicate(edge_b, color=C_OK, scale_factor=1.10),
            Transform(status_txt, st4),
            status_bg.animate.set_stroke(C_OK, width=2.2),
            *activate([3], C_OK),
            run_time=1.5
        )
        self.wait(1.8)

        # Final 4-Method Summary Takeaway
        take = self.make_takeaway(
            "4 METHODS", C_OK,
            f'2D DP <span fgcolor="{C_DP}"><b>Θ(m·n)</b></span> · 1D Rolling <span fgcolor="{C_OK}"><b>Θ(n) space</b></span> · Memo DFS <span fgcolor="{C_STAR}"><b>lazy cache</b></span> · Thompson NFA <span fgcolor="{C_NFA}"><b>early-exit linear engine</b></span>.'
        )
        self.play(FadeIn(take, shift=UP * 0.15), run_time=1.0)
        self.wait(3.0)
