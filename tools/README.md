# Free YouTube uploader (replaces Zapier)

`publish.json` lands on `main` -> GitHub runs `upload.py` -> the video is on YouTube -> `result.json` with the link is saved next to the episode.

Cost: nothing. GitHub runs it free because this repo is public, and YouTube allows 100 API uploads a day.

## Set up once (about 10 minutes)

On your own computer, with Python 3 installed, download `tools/login.py` and run it:

    python login.py

It opens each page and waits for you: make the Google login (type **Desktop app**, then Download JSON), log in with the account that owns the channel and tick both boxes, press **Enable** for the YouTube API if it asks, and paste the keys once into a GitHub secret called `YT_KEYS`. It checks that the login is for the right channel, and it never shows the keys.

Then test: Repo > Actions > Upload to YouTube > Run workflow, with "Only test" ticked. A green tick means the login works. Nothing is uploaded.

The keys open your channel. Put them only in GitHub secrets: not in a chat, not in a file in this repo.

If Google says the login is not allowed because the channel is a Brand Account, make a normal project instead: https://console.cloud.google.com/auth/overview, audience **External**, then **Publish app** (in "Testing" the login stops working after 7 days), and a Desktop app client.

## Use

    python make.py episodes/NAME            # every check must say PASS
    python tools/publish.py episodes/NAME   # add --public only from the auto_public_from date
    git add episodes/NAME && git commit -m "NAME" && git push

A few minutes later `git pull` brings `result.json` (link, channel, privacy) or `upload_error.json` (what went wrong).

## What it refuses to do

- upload to any channel except `channel_id` in `channel.json`
- upload a title that is already among the channel's last 200 videos, or an episode that has a `result.json`
- go public before `auto_public_from`
- send a file that is not the one that was checked

If the connection drops it asks YouTube how much arrived and carries on, so one upload never becomes two videos.

Test without internet: `python tools/test_upload.py` and `python tools/test_login.py`
