# Hinglish science video factory

`episode.json` (script) + `scenes.js` (animation) -> finished YouTube video with voice, captions, music and effects.

    pip install -r requirements.txt
    playwright install chromium      # only if Chrome is not installed
    python make.py episodes/pressure-cooker --stills
    python make.py episodes/pressure-cooker

Needs Python 3.10 to 3.13, ffmpeg on the PATH, and Chrome or Chromium. The first run downloads the voice files (354 MB).

| File | Job |
|---|---|
| `make.py` | runs everything, then checks the result |
| `engine/voice.py` | Hindi/English voice and exact word timing |
| `engine/stage.js` | drawing kit and captions |
| `engine/sound.py` | original music and sound effects |
| `ROUTINE.md` | what Claude does each day |
| `channel.json` | voice, weekly video day, auto-publish date |

Voices: `hm_omega`, `hm_psi` (male), `hf_alpha`, `hf_beta` (female). Set `voice` in the episode.
Licences: Kokoro voice model Apache-2.0, Baloo 2 font OFL 1.1.
