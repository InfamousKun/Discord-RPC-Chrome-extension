<p align="center"><img src="extension/images/icon128.png" alt="" width="96"></p>
<h1 align="center">Eye</h1>
<p align="center">Shows what you are watching and listening to in Chrome on your Discord profile.</p>
<p align="center"><img src="docs/popup.png" alt="The Eye popup: first-time setup, a video showing on Discord, and sharing switched off" width="900"></p>

## What it shows

| Site | On your Discord profile |
|---|---|
| YouTube | Video title, channel, thumbnail and progress bar |
| YouTube Music | "Listening to", with song, artist, cover and progress bar |
| X | Scrolling the feed, exploring, or reading a post |
| Instagram | Scrolling the feed, Reels, stories, or a post |
| anisuge.tv | Anime title, episode, cover and progress bar |

A playing video or song comes first. X and Instagram show only while their tab is on screen. The status clears when you pause or close the tab.

## Install

You need Windows, Google Chrome and the [Discord desktop app](https://discord.com/download).

1. **[Download Eye](https://github.com/InfamousKun/Discord-RPC-Chrome-extension/archive/refs/heads/main.zip)**, right-click the zip and choose **Extract All**. Put the folder somewhere it can stay.
2. Double-click **`install.bat`**. It installs [Node.js](https://nodejs.org) if you don't have it, and connects Eye to Chrome. If Windows shows a warning, choose **More info**, then **Run anyway**.
3. In Chrome, open `chrome://extensions` and turn on **Developer mode** at the top right.
4. Click **Load unpacked** and choose the **`extension`** folder.
5. Click the Eye icon in the toolbar (it may be under the puzzle piece) and add your Application ID, as described below.
6. Refresh any tabs that were already open.

### Get your Application ID

This is free and takes about a minute.

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and sign in.
2. Click **New Application**, name it `Eye`, and create it.
3. Copy the **Application ID** from the General Information page and paste it into Eye.

The Application ID is not a secret. Never share a bot token or your password; Eye doesn't need either.

## Privacy

- Eye sends your activity only to the Discord app on your computer. It has no server and collects nothing.
- Everyone who can see your Discord profile can see your status. Use the switch in the popup to stop sharing.
- Direct messages, and the names on X and Instagram profiles and stories you open, are never shared. The author of a post you open can be.

## Something not working?

| Problem | Try this |
|---|---|
| Nothing appears on Discord | Open the Eye popup; it says what is wrong. Check that activity sharing is on in Discord's settings. |
| "Open the Discord desktop app" | Discord in a browser tab is not enough. Eye retries every 15 seconds. |
| "Run install.bat" | Run `install.bat` again. This also happens if you moved the folder. |
| "Invalid Client ID" | Copy the Application ID again and use **Change Application ID** in the popup. |
| A site stopped showing up | Refresh the tab. If that doesn't help, [open an issue](https://github.com/InfamousKun/Discord-RPC-Chrome-extension/issues). |

## Update or uninstall

**Update:** download the new version, replace the folder's contents, and click the reload arrow on Eye's card in `chrome://extensions`.

**Uninstall:** remove Eye in `chrome://extensions`, run this command, then delete the folder.

```bat
reg delete "HKCU\Software\Google\Chrome\NativeMessagingHosts\tv.anisuge.discord" /f
```

## How it works

A Chrome extension can't talk to the Discord app directly, so Eye has two parts:

- **`extension/`** reads what is playing and shows the popup.
- **`host/`** is a small Node.js helper that Chrome starts when there is something to show. It passes the activity to Discord and closes when you stop.

There are no dependencies to install. To run the tests on Windows:

```bat
cd host
node --test
```

## Support

[Support me on Ko-fi](https://ko-fi.com/infamouskun)

## License

[MIT](LICENSE). Eye is not affiliated with Discord or any of the sites it supports.
