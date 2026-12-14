#!/usr/bin/env python3
"""Genera un único Audio Sprite .ogg (Opus) y data/audio_map.js desde los mazos JS."""

import asyncio
import json
import os
import shutil
import socket
import subprocess
import wave
import aiohttp
import edge_tts

VOICE = "en-US-AndrewNeural"
FALLBACK_VOICES = ("en-US-AndrewNeural", "en-US-GuyNeural")
PAD_SEC = 0.16
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = "/tmp/dayone_tts_cache"
DECK_FILES = [
    os.path.join(BASE_DIR, "data", "a1.js"),
    os.path.join(BASE_DIR, "data", "a2.js"),
    os.path.join(BASE_DIR, "data", "dev.js"),
]
OUT_AUDIO = os.path.join(BASE_DIR, "assets", "audio", "voices.ogg")
OUT_MAP = os.path.join(BASE_DIR, "data", "audio_map.js")


def load_cards():
    """Extrae id y texto en inglés usando Node para parsear JS nativo."""
    js = """
    global.window = {};
    for (const f of process.argv.slice(1)) require(f);
    const all = [...(window.DECK_A1 || []), ...(window.DECK_A2 || []), ...(window.DECK_DEV || [])];
    console.log(JSON.stringify(all.map(c => ({ id: c.id, en: c.en }))));
    """
    raw = subprocess.check_output(["node", "-e", js, *DECK_FILES], text=True)
    return json.loads(raw)


async def synth_one(sem, connector, card, out_mp3):
    if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 0:
        return
    tmp_mp3 = out_mp3 + ".part"
    async with sem:
        for attempt in range(6):
            voice = FALLBACK_VOICES[0 if attempt < 4 else 1]
            try:
                comm = edge_tts.Communicate(
                    card["en"],
                    voice,
                    rate="-5%",
                    connector=connector,
                    connect_timeout=6,
                    receive_timeout=12,
                )
                await asyncio.wait_for(comm.save(tmp_mp3), timeout=15)
                if os.path.getsize(tmp_mp3) == 0:
                    raise RuntimeError(f"Empty audio for {card['id']}")
                os.replace(tmp_mp3, out_mp3)
                await asyncio.sleep(0.25)
                return
            except Exception:
                if os.path.exists(tmp_mp3):
                    os.remove(tmp_mp3)
                if attempt == 5:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))


def probe_duration(path):
    with wave.open(path, "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


async def main():
    cards = load_cards()
    os.makedirs(os.path.dirname(OUT_AUDIO), exist_ok=True)
    os.makedirs(CACHE_DIR, exist_ok=True)
    tmp_dir = CACHE_DIR
    connector = aiohttp.TCPConnector(family=socket.AF_INET, limit=4)
    try:
        sem = asyncio.Semaphore(2)
        tasks = []
        mp3_paths = {}
        for c in cards:
            p = os.path.join(tmp_dir, f"{c['id']}.mp3")
            mp3_paths[c["id"]] = p
            tasks.append(synth_one(sem, connector, c, p))

        print(f"Sintetizando {len(cards)} frases con {VOICE} (IPv4)...")
        await asyncio.gather(*tasks)

        pad_wav = os.path.join(tmp_dir, "pad.wav")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=24000:cl=mono",
                "-t",
                str(PAD_SEC),
                pad_wav,
            ],
            check=True,
        )

        # Normalizar cada clip a WAV 24kHz mono para concatenación exacta sin desfase
        concat_list = os.path.join(tmp_dir, "concat.txt")
        audio_map = {}
        cursor = 0.0
        with open(concat_list, "w", encoding="utf-8") as cf:
            for c in cards:
                cid = c["id"]
                wav = os.path.join(tmp_dir, f"{cid}.wav")
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-v",
                        "error",
                        "-i",
                        mp3_paths[cid],
                        "-ar",
                        "24000",
                        "-ac",
                        "1",
                        wav,
                    ],
                    check=True,
                )
                dur = probe_duration(wav)
                audio_map[cid] = [round(cursor, 3), round(dur, 3)]
                cf.write(f"file '{wav}'\n")
                cf.write(f"file '{pad_wav}'\n")
                cursor += dur + PAD_SEC

        print("Codificando sprite Opus (.ogg 24kbps mono)...")
        subprocess.run(
            [
                "nice",
                "-n",
                "10",
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                concat_list,
                "-c:a",
                "libopus",
                "-b:a",
                "24k",
                "-ac",
                "1",
                OUT_AUDIO,
            ],
            check=True,
        )

        with open(OUT_MAP, "w", encoding="utf-8") as mf:
            mf.write("window.AUDIO_MAP = ")
            json.dump(audio_map, mf, separators=(",", ":"))
            mf.write(";\n")

        size_kb = os.path.getsize(OUT_AUDIO) / 1024
        print(f"OK: {len(audio_map)} audios -> {OUT_AUDIO} ({size_kb:.1f} KB, {cursor:.1f}s)")
    finally:
        for fn in os.listdir(tmp_dir):
            if fn.endswith((".wav", ".part", ".txt")):
                try:
                    os.remove(os.path.join(tmp_dir, fn))
                except OSError:
                    pass
        await connector.close()


if __name__ == "__main__":
    asyncio.run(main())
