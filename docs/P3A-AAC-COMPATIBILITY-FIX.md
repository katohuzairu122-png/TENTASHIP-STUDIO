# TIDCS — P3A AAC compatibility correction

Date: 2026-12-17. Corrective slice only; all 662 files listed by the prior P3A manifest are immutable. The owner reports 573/573 Node tests, Python 3.13.17, Pillow 13.0.0 and FFmpeg/FFprobe 9.1 Gyan full build available on Windows. The encoder completed and the original verifier rejected `AAC_PACKET_TIMELINE`. Its previous exact stream duration and AAC priming checks had already passed. The precise mismatching packet(s) have not been observed: no Windows MP4 or packet listing was supplied. Do not claim the new FFmpeg version caused a specific duration discrepancy until the read-only diagnostic confirms it.

The new `p3a-render-aac-fix.py` entry point is derived from the preserved original renderer. Encoding parameters are unchanged. The original renderer and verifier remain as historical files; use the new package verifier and new renderer for this correction. The 939 packet count, all packet PTS, all nonfinal durations, initial 1024-sample priming evidence, 960,000 playable samples and actual decoded media checks remain mandatory. FFprobe's final duration may be 512 or 1024 samples, only when an independently parsed, bounded nonfragmented MP4 audio edit list, movie/track durations, media timescale, sample count and sample timing table establish an exact 20-second presented interval after priming. The supported stored timing forms are 938 full packets plus one shortened packet, or 939 full packets. Missing timestamps/durations, different interior durations, unexpected edit structure and inconsistent sample tables remain blocked. The actual reported final duration and the presented final 512 samples are now separately recorded. Decoded PCM must contain exactly 960,000 or 960,512 samples; other lengths fail closed. This narrow metadata parser is not a general MP4 validator or untrusted-input sandbox.

## Workstation run

Use a clean extraction. Keep the failed `D:/TIDCS-P3A-OUTPUT-LANDSCAPE` directory unchanged. First verify the new manifest and run the 18 Python regression tests with `-B` (no Python cache files inside the immutable package). Diagnose the previous incomplete MP4, if present, before spending time on a new render. The diagnostic reads only and cannot issue a receipt. If any unexpected timeline difference remains, preserve the media and return the `P3A_AAC_DIAGNOSTIC` and `P3A_AUDIO_STREAM` lines; do not re-render or suppress the checks.

```bash
node scripts/verify-p3a-aac-fix-package.mjs
python -B tests/p3a-aac-timeline-test.py
python -B scripts/p3a-render-aac-fix.py --diagnose-file /d/TIDCS-P3A-OUTPUT-LANDSCAPE/incomplete/candidate.mp4
python -B scripts/p3a-render-aac-fix.py --profile landscape --preset crossfade-v1 --output-dir /d/TIDCS-P3A-OUTPUT-LANDSCAPE-RETRY02
python -B scripts/p3a-render-aac-fix.py --verify-dir /d/TIDCS-P3A-OUTPUT-LANDSCAPE-RETRY02
```

The new output directory must not exist. If the previous incomplete file is unavailable, the fresh render may be used instead; never create an acceptance receipt for the old incomplete output. The new receipt is `tidcs-p3a-local-output-v2`, with `tidcs-p3a-verification-v2` evidence. Prior v1 receipts remain historical. Any future custody ingestion must explicitly support and validate the applicable receipt version.

## Executed local validation

- 573/573 inherited Node tests executed again, zero failures/skips.
- 18/18 separate Python unit tests passed, including synthetic full-final-packet reports, shortened sample tables, full stored final packets with exact clipping, and rejection of missing timing, shifted PTS, invalid priming, wrong edit range, duration mismatches, invalid sample count and malformed bounds. Synthetic metadata fixtures are not encoded playable media or Windows runtime evidence.
- Actual new 1920x1080 crossfade MP4 rendered and independently verified on Linux using FFmpeg 7.1.5 and Pillow 12.3.0; actual 939 packets, 512 reported final duration, 960000 playable samples, 960512 decoded samples, 600 frames at 30fps and 17 sampled visual checks. The old actual landscape MP4 also passed the read-only timing diagnostic. The full-final-packet alternative is covered by synthetic metadata tests, not actual FFmpeg 9.1 output.
- No changes to original source or host files, no shared migrations, no external provider calls, no publication. The existing P3A synthetic-only limits, full operational/security gates, licensing, real narration, approved artwork, and Windows rendering acceptance remain outstanding.
