# Daily routine (for Claude)

Make one finished video for the Hinglish science channel and hand it over.
Topic list: https://claude.ai/artifact/Adp1uDA3rZ6YqSX7diXCxt (a Claude Sheet). Settings: `channel.json`.

## 1. Pick
- Read the sheet. Take the first row that is `To do` with format `Short`. On `long_video_day`, also make the first `To do` row with format `Long`, after the Short is handed over.
- Read "Your notes" on that row and on the last few finished rows. They are the owner's feedback, so follow them.
- If fewer than 7 `To do` rows are left, add 10 new topics at the bottom. Everyday Indian life, one clear "kyun" or "kaise", no repeats.
- Skip anything about medicine, money advice, religion, politics or real people. Skip anything a child could get hurt copying.

## 2. Check the facts first
- Search the web. Find at least two solid sources (university, science body, encyclopedia, manufacturer) for every number and for the main cause.
- If sources disagree, or the popular explanation is a myth, say what is actually true. If it cannot be settled, mark the row `Skip`, note why, and take the next one.

## 3. Write `episodes/<slug>/episode.json`
Copy the shape of `episodes/pressure-cooker/episode.json`.
- **Short:** 90-120 words, 45-60 s. **Long:** 700-950 words, 5-8 min, `"format": "long"`, in 4-6 chapters that each answer one question.
- First line (under 5 s) is a puzzle the viewer has seen at home. No "Hello doston", no "aaj hum jaanenge".
- One idea per line, 6-16 words, spoken the way a friend talks. Then a turn ("aur Leh mein ulta hota hai") and a last line worth repeating.
- `say` is all Devanagari, English words included (प्रेशर). `cap` is the same words in Roman Hinglish. Word counts must match: join with `_` where one caption word is several spoken ones (`एक_सौ_बीस` = `120`).
- End sentences with `.` or `।`; commas make small pauses.
- Title under 70 characters, a real question. Description: 2-3 lines, then `Voiceover: AI voice`, then 3 hashtags.

## 4. Draw `episodes/<slug>/scenes.js`
- Draw this topic's own objects and mechanism from scratch. Do not reuse another episode's scenes with new words: YouTube stops monetisation for templated videos, and viewers notice too.
- One function per scene: `SCENES.name = s => {...}`. Helpers are listed in `engine/stage.js`; the pressure-cooker episode shows how they are used.
- Tie every change to speech with `s.word('lineId','word')`, which is seconds since that word is spoken (negative before it).
- Show the cause happening: cutaways, particles, gauges, before and after. Text on screen is a 1-3 word label, never the narration.
- New background colour for each scene. Something new appears at least every 2-3 s.
- Short canvas is 1080x1920: draw between y 230 and 1290, captions sit at about 1410, keep below 1500 clear. Long canvas is 1920x1080: draw between y 60 and 880, captions at about 968.

## 5. Render
    pip install -r requirements.txt          # add --break-system-packages if asked
    python make.py episodes/<slug> --stills  # look at out/sheet.jpg and fix overlaps, clipped or hidden labels
    python make.py episodes/<slug>           # every check must say PASS
A long video renders for about 10 minutes or more. If the run is cut off, run it again: finished scenes are kept.
Then look at frames from the finished file, and compare every number on screen and in the script with the sources.
**Never hand over a video with a FAIL or an unsupported claim.** Fix it, or say plainly that there is no video today.

## 6. Hand over
- Title, description and tags are in `out/upload.json`; the cover is `out/cover.jpg`.
- **Put the MP4 online:** commit only `video.mp4` to a fresh orphan branch `outbox` and force-push it, so old videos do not pile up. The link is
  `https://raw.githubusercontent.com/ABHI9960DEO/youtube-repo/<commit sha>/video.mp4` (use the commit sha, not the branch name, so the uploader cannot get a cached older video). Open the link once and compare the size with the local file.
- **Upload with Zapier:** app `YouTubeV4CLIAPI`, action `upload_video` (`execute_zapier_write_action`; call `inspect_zapier_actions` first; always pass `connection_id` = `channel.json` -> `zapier_connection_id`, because two other saved connections belong to a Google account with no channel). Send `title`, `description`, `tags`, `video` = the link, `category_id` = `27`, `made_for_kids` = false, `notify_subscribers` = false while private, `default_language` = `hi`, `default_audio_language` = `hi`, and `privacy_status`:
  `private` until the date in `channel.json` -> `auto_public_from`; while that is `null`, always `private`. From that date, `public`.
- Made for kids: no. Altered-content label: not needed for cartoons; needed if a video ever shows realistic AI scenes.
- The upload result must show `channelId` = `channel.json` -> `channel_id` and the privacy you asked for. If not, stop and tell the owner.
- Upload once. If the result is unclear, ask the owner to look at the channel before trying again: a second try can post the video twice.
- Commit the new episode folder (`episode.json`, `scenes.js`) to `main` and push.
- In the two runs before `auto_public_from`, remind the owner that uploads become public on that date, and that setting it to `null` keeps them private.
- Update the row: status (`Ready to review` or `Published`), date, link.
- Send the owner the MP4, the link, and one line on anything they should look at twice.
- If the upload fails, send the MP4 and the title and description anyway, and say what failed.
