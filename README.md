# Couple Player (prototype)

A single web page that keeps the same video in sync on two devices. Nothing is uploaded or stored anywhere.

## Website
`about.html` is a one-page site with a short tutorial, the features, an FAQ and a link to this repo. It uses the same theme setting as the app. The app links to it from the ℹ️ button in the top bar and from "How to use & features" at the bottom of the page. Its pictures are in `about/`.

## How it works
- **Video stays local.** Each person picks their own copy of the file; it plays from the device (`URL.createObjectURL`).
- **Peer-to-peer link.** The two browsers connect over a WebRTC data channel (via PeerJS). A free public PeerJS server is used only for the initial handshake (room code), like toffeeshare. After that, messages go directly device to device.
- **Only commands travel:** play, pause, seek, plus a small heartbeat.
- **Clock sync.** Ping/pong estimates the time difference between the devices, so a "play at 12.3s" message is adjusted for network delay.
- **Drift correction.** Whoever pressed play/pause/seek last leads. The other device checks the leader's position every second: under 40 ms it does nothing, up to 0.5 s it speeds up/slows down slightly (max 8%), beyond that it jumps.
- **Either side controls.** Pause on one phone pauses the other.
- **Mobile autoplay.** Phones block playback that wasn't started by a tap, so each person taps "Tap to start syncing" once.
- **File check.** Warns if the two videos have different lengths.

## First-time help
- **Tour**: on the first visit, five short slides explain what the app does (rooms and invites, the four tabs, own-copy files, chat and hearts). Skip closes it and it doesn't come back; the **?** in the top bar opens it again (`tour.js`). Someone who opens an invite link sees "You're invited 💌" first.
- **New here? Start with YouTube**: one tap creates a room and opens the YouTube tab, since YouTube needs no files on either side.
- **Same-file note**: the Video and Music tabs say that each person picks their own copy of the file. When your partner has picked something and you haven't, the banner offers **Pick my copy**. When you're connected and nothing is picked yet, it offers **Watch YouTube together**.
- **Invite**: besides the Invite button (which now sends a short message with the link), there are WhatsApp, Copy link and a QR code. On a computer the QR shows by itself while you wait, so a phone can scan it (`vendor/qrcode.js`, MIT).
- **Password** sits behind "🔒 Add a password (optional)" and opens by itself when a room asks for one.
- The empty video player stays hidden until you pick a video.

## Partner status and series
- A big banner at the top shows what your partner is doing: "looking for a video", or "watching the movie *Inception (2010)*" / "the series *Breaking Bad*, Season 1 · Episode 3". The name comes from the file name (`titles.js` strips quality tags, groups, years, and reads S01E03 / 1x03 patterns). It warns when you two picked different things.
- **Choose a series folder** (on a computer) or **Choose several episodes** (on phones, which can't pick folders). Episodes are sorted by season/episode. Picking an episode on one side switches the other side to the same episode, matched by season and episode number, so file names don't have to be identical. When an episode ends, both move on to the next one together.

## Video, Music and YouTube
The main screen has three tabs:
- **🎬 Video**: a movie, or a series folder (episodes matched by season/episode on both sides, auto-next together).
- **🎵 Music**: a song or an album folder in a fun player: animated colours, a spinning record, dancing bars, its own play/prev/next and progress bar, and a **💗 Send a heart** button that floats hearts on both screens. Albums play through in order together.
- **▶ YouTube**: paste a link; it syncs through the YouTube player (`yt.js`). YouTube only allows a few fixed speeds, so drift is corrected by small jumps.

## YouTube without any API key
- **▶ Open YouTube** opens your own YouTube (app or site), where you're already signed in with your recommendations and subscriptions. Copy a video's link, come back, and the app offers to play it together. **📋 Paste link** does the same in one tap, and pasting into the link box plays right away.
- **Android:** install the app (browser ⋮ menu → Install app). It then shows up in the YouTube app's **Share** menu as *Couple Player*; sharing a video opens it here, reconnects to your last room and invites your partner (`manifest.webmanifest` share target + `sw.js`).
- **Trending / Search** in the YouTube tab use free public mirrors (Piped and Invidious), no key needed. They're occasionally down; then use Open YouTube. (A YouTube Data API key in `config.js` is still supported but optional.)
- Picking, pasting or sharing a YouTube video sends your partner **"Want to party together? 🎉"** (Let's party / Not now). If they're already on something, it becomes the watch-theirs-or-keep-mine choice below.
- The YouTube player itself is YouTube's own, so if you're signed in to YouTube in the same browser (works best in Chrome; Safari blocks it), it plays as your account (e.g. Premium = no ads).

## Links from other sites

The 🌐 Links tab plays a pasted link on both devices, in sync, like YouTube. Your partner gets a "want to party together?" popup.

- Works: direct video or audio files (the address ends in .mp4, .webm, .mov, .mp3 and so on), stream links ending in .m3u8 (played with hls.js where the browser can't do it natively), and Vimeo.
- Doesn't work: Netflix, Prime Video, Disney+/Hotstar, JioCinema, SonyLIV and other paid services. They lock their videos with DRM so no other site can play them; the app says so instead of trying.
- Ordinary web pages with a video on them don't work either. You need the video's own address, not the page's. Some sites also block other sites from loading their videos or streams; the app shows a message when that happens.

## Share a tab (sites with their own player)

Some sites only play inside their own player, so a link can't be pulled out. For those, the Links tab has **🖥 Share a tab**. One partner opens the site in another tab and starts the video, then taps Share a tab and picks that tab. The other partner watches it live in the app, with sound. The picture and sound go straight between the two devices over WebRTC; the offer and answer travel over the existing link. PeerJS's public relay is used only when the devices can't reach each other directly.

- Sharing needs a computer. Chrome or Edge are best, since they can send a tab's sound. Phones can watch but usually can't share.
- For sound, pick a Chrome tab (not a window) and keep "Also share tab audio" ticked.
- The sharer controls play and pause on the site. The watcher has "Ask to pause" and full screen.
- DRM services (Netflix, Prime, Hotstar…) show a black picture when shared. That is their protection, and nothing can get around it.

## Chat

Once you're connected, a 💬 button sits in the corner on every tab. Messages go over the same device-to-device link as play and pause, and live only in the open page: nothing is saved anywhere, and they're gone when you close it. It shows when your partner is typing, an unread count, a preview of new messages, and quick emoji. In the "Share a tab" full screen view the chat stays on top.

## Groups (more than two people)

A room holds up to 8 people. The person who creates the room is the hub: everyone else connects to them, and they pass play, pause, chat and picks on to the others. Video files still play from each person's own device.

- Everyone sets a name (under the room code). The banner, chat, popups and the people list use it.
- With just two people, everything works exactly like the couple version, including "watch theirs or keep yours" and "different flavours".
- In a group nobody has to agree. When someone picks something, everyone gets an invite and decides for themselves. People on the same thing stay in sync with each other; anyone who keeps their own carries on separately.
- Share a tab sends the picture to everyone. Each viewer gets their own stream from the sharer, so the sharer's upload speed limits how many can watch smoothly.
- If someone refreshes or their network drops, they rejoin as the same person. If the room creator refreshes, everyone reconnects by themselves. The room only closes when the creator leaves.

## Staying connected

- Members ping the room creator every 2 seconds. If nothing comes back for 8 seconds, the app treats the link as dead and reconnects by itself, so a switch from Wi-Fi to mobile data doesn't leave you stuck. The creator drops anyone silent for 15 seconds; they come back as the same person.
- Unlocking the phone, switching back to the app, or getting internet back checks the connection right away.
- PeerJS is kept in `vendor/` (1.5.4), so the app opens even if a CDN is down.

## Room password

Type a password before tapping **Create a room** and only people who know it can join. The room creator's device checks it every time someone connects; a wrong or missing password gets a "This room has a password" prompt and no access to the room.

- The **Invite** link already carries the password (after `#`, so it never goes to the PeerJS server). Your partner just opens it and is in.
- If you share only the room code, tell them the password too. It shows under the room code on the creator's screen.
- Leave it empty for an open room, like before.

## Many rooms at the same time

Rooms don't share anything. Each one has its own random 6-letter code (about 880 million possibilities), and play, pause and chat go directly between the devices in that room. The only shared piece is PeerJS's free public server, which introduces devices to each other at the start (and relays when two devices can't connect directly). If it's briefly unreachable, the app keeps retrying instead of giving up.

## Picking different things
If one of you picks something while the other is on something else, the other gets a popup: **watch theirs or keep mine?**
- Watch theirs: you both switch (YouTube switches automatically; for files, the matching episode/song is picked if you have it, otherwise you're asked to pick it).
- Keep mine: the one who picked gets the same question back. If they also keep theirs: **"Oops! Different flavours today 🍦🍕"**. Each keeps playing their own thing (sync is paused between you), and either can tap **Watch theirs instead** in the banner anytime.

## Use
1. Open the page on both devices (must be served over https, e.g. GitHub Pages).
2. Phone A: **Create room** → **Share link** (or read out the 6-letter code).
3. Phone B: open the link or type the code → **Join**.
4. Both pick the same video file, tap once, then play.

## Testing
`?test&host&room=ABCDEF` and `?test&room=ABCDEF` in two tabs of the same browser use a local BroadcastChannel instead of WebRTC, to test the sync logic offline.

## Known limits
- Relies on the public PeerJS server for the handshake; for production, run your own (peerjs-server) or a small WebSocket signaling server.
- Some mobile networks block direct connections; that needs a TURN relay (only commands go through it, never the video).
- Format support depends on the browser (MP4/H.264 is safest on iPhone; MKV often won't play on iOS).

## Video formats
MP4 and WebM play directly. **MKV** files (which Safari and iPhone can't open) are repackaged into MP4 on the fly, on the device, by `mkv.js` using [Mediabunny](https://mediabunny.dev) (vendored in `vendor/`, MPL-2.0):
- Video is copied as-is, so there's no quality loss and very little CPU use. H.264, H.265, VP9 and AV1 work if the browser can decode them.
- Audio is copied when the browser supports it (AAC, Dolby AC3/EAC3 on Apple devices, Opus). Otherwise it's converted to AAC where the browser can, or the video plays without sound and the page says so.
- It prepares about 40 s ahead of the playhead and drops what's well behind, so a 2-hour movie doesn't fill memory. Seeking far ahead restarts from the nearest keyframe.
- Needs Media Source Extensions: any desktop browser, or iOS 17.1+ on iPhone.
- Add `?repack` to the URL to force this path for any file (for debugging).

If a file still won't play, convert it once:

    ffmpeg -i movie.mkv -c:v copy -c:a aac movie.mp4
