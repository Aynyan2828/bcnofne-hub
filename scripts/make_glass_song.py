"""ガラスの弦の音を作る：ソロギターの WAV を 1 番ぶんだけ切り、1 音ずつの切れ目を出す。
使い方: python make_glass_song.py <wav> <開始秒> <終わり秒> <名前>
出す物: public/audio/glass-<名前>.mp3 と src/lib/glassSongs/<名前>.ts
MP3 の頭のずれはブラウザごとに違うけん、0.1 秒に合図の「プチ」を入れ、再生側はそこを基準に切る（合図は鳴らさん）。
"""
import subprocess, sys
from pathlib import Path
import librosa, numpy as np

SR, HOP, HEAD, PRE, GAP_MIN = 44100, 256, 0.5, 0.012, 0.19
wav, t0, t1, name = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
root = Path(__file__).resolve().parents[1]
y, _ = librosa.load(wav, sr=SR, mono=True, offset=t0, duration=t1 - t0)
env = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)
peaks = librosa.onset.onset_detect(onset_envelope=env, sr=SR, hop_length=HOP, delta=0.07, wait=8)
# 近すぎる音（和音のばらし・装飾）は強い方へまとめて 1 本にする
keep: list[int] = []
for p in sorted(peaks, key=lambda i: -env[i]):
    if all(abs(p - k) * HOP / SR >= GAP_MIN for k in keep):
        keep.append(int(p))
keep.sort()
# 切れ目は、はじく直前のいちばん静かな所に置く
cuts = []
for p in keep:
    c = int(p * HOP); a = max(0, c - int(0.035 * SR))
    rms = [float(np.sqrt(np.mean(y[i:i + 220] ** 2))) for i in range(a, c + 1, 110)]
    cuts.append(max(0.0, (a + 110 * int(np.argmin(rms))) / SR))
first = cuts[0]
y = y[int(first * SR):]; cuts = [c - first for c in cuts]
fade = int(SR * 1.2); y[-fade:] *= np.linspace(1, 0, fade)
C = np.abs(librosa.cqt(y, sr=SR, hop_length=512, fmin=librosa.midi_to_hz(48), n_bins=40))
end = len(y) / SR
top = []
for i, c in enumerate(cuts):
    e = cuts[i + 1] if i + 1 < len(cuts) else end
    a = int((c + 0.03) * SR / 512); b = max(a + 2, int(e * SR / 512))
    top.append(48 + int(np.argmax(C[:, a:b].mean(1))))
full = np.zeros(int(HEAD * SR) + len(y), dtype=np.float32)
full[int(0.1 * SR):int(0.1 * SR) + 8] = 0.95
full[int(HEAD * SR):] = y * (0.85 / np.abs(y).max())
out = root / f"public/audio/glass-{name}.mp3"; out.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", str(out)], input=full.tobytes(), check=True)
ts = root / f"src/lib/glassSongs/{name}.ts"; ts.parent.mkdir(parents=True, exist_ok=True)
rows = ",".join(f"[{c:.3f},{m}]" for c, m in zip(cuts, top))
ts.write_text(f"/** scripts/make_glass_song.py が書いた。[切れ目の秒, いちばん目立つ音の高さ]。手で直さん */\nexport const SONG = {{ src: '/audio/glass-{name}.mp3', end: {end:.3f}, cuts: [{rows}] as [number, number][] }};\n", encoding="utf-8")
d = np.diff(cuts + [end])
print(name, "本数", len(cuts), "長さ", round(end, 1), "1音の長さ 最短/中央/最長", d.min().round(3), np.median(d).round(3), d.max().round(3), "KB", out.stat().st_size // 1024)
