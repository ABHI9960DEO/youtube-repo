# Hindi science video factory

`episode.json` (script) + `scenes.js` (animation) -> finished YouTube video with voice, captions, music and effects.

    pip install -r requirements.txt
    playwright install chromium      # only if Chrome is not installed
    python make.py episodes/matka --stills
    python make.py episodes/matka

Needs Python 3.10 or newer, ffmpeg on the PATH, and Chrome or Chromium. The first run downloads the voice models (420 MB).

| File | Job |
|---|---|
| `make.py` | runs everything, then checks the result |
| `engine/voice.py` | Hindi voice, a listening check on every line, and exact word timing |
| `engine/stage.js` | drawing kit and captions |
| `engine/sound.py` | original music and sound effects |
| `ROUTINE.md` | what Claude does each day |
| `channel.json` | channel, voice, weekly video day, auto-publish date |

To change the voice, set `"voice"` in `channel.json` to another number (0 to 9). `6` is a deep male voice, `4`, `0` and `2` are higher ones. `"speed"` is 1.0 for normal.
Licences: Supertonic 3 voice OpenRAIL-M (commercial use allowed; videos must say the voice is AI, which `make.py` adds to every description, and the voice must not imitate real people), Omnilingual ASR Apache-2.0, Baloo 2 font OFL 1.1.
