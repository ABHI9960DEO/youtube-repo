# Free YouTube uploader (replaces Zapier)

`publish.json` lands on `main` -> GitHub runs `upload.py` -> the video is on YouTube -> `result.json` with the link is saved next to the episode.

Cost: nothing. GitHub runs it free because this repo is public, and YouTube allows 100 API uploads a day.

## Set up once (about 15 minutes)

Use the Google account that **owns the YouTube channel** for steps 1 to 3.

1. **Make the app.** Open https://console.cloud.google.com/auth/overview/personal, choose application type **Desktop app**, accept the terms, press Continue, then **Download JSON**. Google shows the secret only once.
2. **Switch on YouTube.** In the same project open https://console.cloud.google.com/apis/library/youtube.googleapis.com and press **Enable**.
3. **Log in.** On your own computer run `python tools/login.py path/to/client_secret.json`. The browser opens; pick the channel and tick both YouTube boxes. Three values are printed.
4. **Save them in GitHub.** Repo > Settings > Secrets and variables > Actions > New repository secret. Add `YT_CLIENT_ID`, `YT_CLIENT_SECRET` and `YT_REFRESH_TOKEN`. Then delete the JSON file.
5. **Test.** Repo > Actions > Upload to YouTube > Run workflow, with "Only test" ticked. A green tick means the login works. Nothing is uploaded.

The three values are keys to your channel. Put them only in GitHub secrets: not in a chat, not in a file in this repo.

If step 3 says the login is not allowed because the channel is a Brand Account, make a normal project instead: https://console.cloud.google.com/auth/overview, audience **External**, then **Publish app** (in "Testing" the login stops working after 7 days), and a Desktop app client.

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

Test without internet: `python tools/test_upload.py`
