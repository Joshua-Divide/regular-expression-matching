"""
Combine rendered 1080p Manim scenes + Kokoro-82M TTS tracks into the final
synced explainer video: RegularExpressionMatching/video/regex_matching_explainer.mp4
Also emits subtitles.vtt and chapters.json, plus verification keyframes.
"""
import json
import subprocess
from pathlib import Path

VIDEO_DIR = Path(__file__).resolve().parent
MEDIA_1080 = VIDEO_DIR / "media" / "videos" / "scenes" / "1080p30"
TTS_DIR = VIDEO_DIR / "tts"
SYNC_DIR = VIDEO_DIR / "synced"
SYNC_DIR.mkdir(parents=True, exist_ok=True)

FINAL_MP4 = VIDEO_DIR / "regex_matching_explainer.mp4"
SUBS_VTT = VIDEO_DIR / "subtitles.vtt"
CHAPTERS_JSON = VIDEO_DIR / "chapters.json"
VERIFY_DIR = Path(r"C:\Users\Divid\.gemini\antigravity\brain\b390b8af-aa35-4e67-9007-1e712734105c\scratch\video_frames")
VERIFY_DIR.mkdir(parents=True, exist_ok=True)


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed:\n{' '.join(cmd)}\nSTDERR:\n{res.stderr[-1200:]}")
    return res.stdout.strip()


def probe_duration(path: Path) -> float:
    out = run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ])
    return float(out)


def fmt_vtt(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}"


def main():
    manifest = json.loads((TTS_DIR / "tts_manifest.json").read_text(encoding="utf-8"))
    synced_files = []
    chapters = []
    vtt_lines = ["WEBVTT", ""]
    cursor = 0.0

    LEAD_IN = 0.30
    TAIL_PAD = 0.65

    for item in manifest:
        num = item["num"]
        scene_cls = item["scene"]
        vid_path = MEDIA_1080 / f"{scene_cls}.mp4"
        wav_path = Path(item["wav"])

        if not vid_path.exists():
            raise FileNotFoundError(f"Missing rendered Manim video: {vid_path}")
        if not wav_path.exists():
            raise FileNotFoundError(f"Missing Kokoro TTS audio: {wav_path}")

        v_dur = probe_duration(vid_path)
        a_dur = probe_duration(wav_path)
        target_dur = max(v_dur, LEAD_IN + a_dur + TAIL_PAD)

        # Gently pace video to match target_dur:
        # Stretch motion gently up to 1.28x, then smoothly hold final crisp frame with tpad
        stretch = min(1.28, target_dur / max(v_dur, 0.1))
        stretched_dur = v_dur * stretch
        pad_tail = max(0.0, target_dur - stretched_dur)

        vf_parts = [f"setpts={stretch:.5f}*PTS", "fps=30"]
        if pad_tail > 0.02:
            vf_parts.append(f"tpad=stop_mode=clone:stop_duration={pad_tail:.3f}")
        # Subtle fade in/out for seamless architectural chapter transitions
        vf_parts.append("fade=t=in:st=0:d=0.30")
        vf_parts.append(f"fade=t=out:st={max(0.1, target_dur - 0.35):.3f}:d=0.35")
        vf = ",".join(vf_parts)

        delay_ms = int(LEAD_IN * 1000)
        af = f"adelay={delay_ms}|{delay_ms},apad=whole_dur={target_dur:.3f},aresample=48000"

        out_clip = SYNC_DIR / f"synced_{num}.mp4"
        print(f"[{num}/07] Syncing {scene_cls}: vid={v_dur:.2f}s, tts={a_dur:.2f}s -> target={target_dur:.2f}s (stretch={stretch:.2f}x, hold={pad_tail:.2f}s)")
        run([
            "ffmpeg", "-y",
            "-i", str(vid_path),
            "-i", str(wav_path),
            "-filter_complex", f"[0:v]{vf}[v];[1:a]{af}[a]",
            "-map", "[v]", "-map", "[a]",
            "-t", f"{target_dur:.3f}",
            "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ac", "2",
            str(out_clip)
        ])

        real_dur = probe_duration(out_clip)
        synced_files.append(out_clip)

        # Extract a clean mid-late verification frame for visual inspection
        sample_t = min(real_dur * 0.62, max(1.0, real_dur - 1.5))
        run([
            "ffmpeg", "-y", "-ss", f"{sample_t:.2f}", "-i", str(out_clip),
            "-frames:v", "1", str(VERIFY_DIR / f"scene_{num}.png")
        ])

        chapters.append({
            "num": num,
            "scene": scene_cls,
            "title": item["title"],
            "start": round(cursor, 2),
            "duration": round(real_dur, 2),
        })

        # Split captions into clean readable sentence cues inside this chapter
        sents = [s.strip() for s in item["text"].replace("!", "!|").replace("?", "?|").replace(".", ".|").split("|") if s.strip()]
        total_chars = sum(len(s) for s in sents) or 1
        t_cur = cursor + LEAD_IN
        for s in sents:
            s_dur = a_dur * (len(s) / total_chars)
            vtt_lines.append(f"{fmt_vtt(t_cur)} --> {fmt_vtt(t_cur + s_dur)}")
            vtt_lines.append(s)
            vtt_lines.append("")
            t_cur += s_dur

        cursor += real_dur

    # Concatenate all 7 synced chapters cleanly
    concat_txt = SYNC_DIR / "concat.txt"
    concat_txt.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in synced_files) + "\n",
        encoding="utf-8"
    )

    print("Concatenating final 1080p MP4 with faststart...")
    run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-c", "copy", "-movflags", "+faststart",
        str(FINAL_MP4)
    ])

    SUBS_VTT.write_text("\n".join(vtt_lines), encoding="utf-8")
    CHAPTERS_JSON.write_text(json.dumps(chapters, indent=2), encoding="utf-8")

    final_dur = probe_duration(FINAL_MP4)
    size_mb = FINAL_MP4.stat().st_size / (1024 * 1024)
    print(f"DONE! {FINAL_MP4} -> {final_dur:.2f}s ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
