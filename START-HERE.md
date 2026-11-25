# Video Editor Kit: start here

Two things this kit does for you, on your own computer:

1. **Edit your footage.** Drop in a talking-head clip, testimonial, a few clips or a song. Pick a style, captions
   and effects. Claude cuts, captions, animates, adds sound and renders it.
2. **Make a video from a script.** No camera needed. Paste a script (English, Hindi or another language). Claude
   makes the voice-over, the animation, music and the branded end card.

Setup takes about 45 minutes the first time. After that, each video is: pick, paste, review.

---

## What you need

| Thing | Why |
|---|---|
| A Windows 10/11 PC or a Mac | Everything renders on your machine |
| 16 GB RAM or more (8 GB works, slowly) | Rendering video frames |
| 30 GB free disk space | Cut-outs, AI images and renders are large |
| A paid Claude plan | Pro works for setup and short reels. Max is better for regular use |
| The Claude desktop app | Claude Code runs inside it |
| Optional: a Higgsfield account | AI voices, AI images and AI video for some "make a video" looks |
| Optional: ElevenLabs | Another source of AI voices |

---

## Part 1: One-time setup

### Step 1. Install the Claude desktop app
Download it from **claude.com/download**, install it and sign in.

### Step 2. Download the kit from GitHub
1. Open **https://github.com/ganeshmakam/Video-Editor-Kit** (no GitHub account needed).
2. Click the green **Code** button, then **Download ZIP**. You get `Video-Editor-Kit-main.zip`.
3. Extract it to `C:\` (Windows) or your home folder (Mac). This makes a folder called `Video-Editor-Kit-main`.
4. Rename that folder to `Video-Editor-Kit`, so the path is short with no spaces: `C:\Video-Editor-Kit` (Windows)
   or `~/Video-Editor-Kit` (Mac).

Have Git installed? You can run `git clone https://github.com/ganeshmakam/Video-Editor-Kit.git C:\Video-Editor-Kit`
instead, and later get updates with `git pull` inside that folder.

### Step 3. Open the kit in Claude Code
1. In the Claude app click **New**, then **Claude Code**.
2. Choose **Local** (it runs on your computer, where your videos are).
3. Pick the `Video-Editor-Kit` folder with the folder picker.
4. Set permissions to **Auto** so it does not ask you yes or no for every command.
5. Use the newest, strongest model for setup.

### Step 4. Connect your AI tools (optional, 2 minutes)
In the Claude app: **Customize**, then **Connectors**. Search **Higgsfield**, click the plus and log in. Do the same
for **ElevenLabs** if you use it. Without them, the code-only looks and the free voice still work.

### Step 5. Let Claude install everything
Paste this into Claude Code:

> Set up this Video Editor Kit on my computer. Follow CLAUDE.md: run the setup script for my system, install anything missing, run both smoke tests, check my connectors, and tell me when it is ready.

Claude runs the setup script in the `setup` folder. It installs Git, Node.js, Python, FFmpeg, uv and Chrome if you
do not have them, builds a Python environment, and downloads HyperFrames, the transcription model and the
animation engine's browser. Say yes when Windows asks for permission to install.

### Step 6. Open a new thread
When Claude says setup passed, click **New** and open Claude Code on the same folder again. Skills load when a
thread starts.

### Step 7. Add your brand once
Copy `Client/_Template` to `Client/<Your-Brand>/`, fill in `brand.md` (colours, logo, handles, end card) and drop
your logo files in. Every video for that brand uses it.

---

## Part 2: Every video

### Step 1. Put your files in `inbox`
Footage, a song, your own voice recording or your logo. (Making a video from a script needs nothing here.)

### Step 2. Open the Video Studio
Double-click `Studio/Video-Studio.html`. It opens in your browser. At the top, choose:

**Edit my footage**
1. What you have (talking head, testimonial, several clips, a silent clip + a script, a song, a long YouTube video)
   and the file names.
2. A style (pick one, or two to blend).
3. Captions: the style's own, your own design (with a live preview), kinetic typography, or none.
4. Effects and moves: let Claude decide, or pick from every effect and move, each shown with a real frame.
5. Brand, sound, and whether you want to approve a brief first.

**Make a video from a script**
1. Paste the script (or tick "I only have a topic"), pick the language and the voice.
2. Pick a look: Flat Explainer, Kinetic Type + Objects, Cinematic Story, Character + X-ray, Pixar-style 3D,
   Brand Data Explainer, Clay Stop-motion, or one of 36 art styles. Or "Recommend for me".
3. Choose on-screen words, story devices (or let Claude decide), brand and sound.

### Step 3. Copy and paste
Click **Copy request for Claude**, paste it into Claude Code, press Enter.

### Step 4. Approve the brief
Claude shows a one-page plan with three directions. Reply with your pick, or "go with your recommendation".

### Step 5. Review and teach it
Finished files land in `videos/<project>/output/` (with and without music). Give notes in plain words: "captions
too small", "the card covers her face", "slower voice". When you like a fix, say **"Save this to the skill."**

---

## The styles (editing)

| Style | Best for | Format |
|---|---|---|
| Floating Cards (Marc) | Founders, coaches, offers and results | 9:16 |
| Motion Design | Case studies and client stories in your brand gradient | 9:16 |
| Paper Collage (Vox) | Opinion, storytelling, songs | 9:16 |
| Face Card + Graphic (Warikoo) | Money and data explainers | 9:16 |
| Whiteboard Explainer | Teaching a process step by step | 9:16 |
| Product Ad | Software and AI product launches | 16:9 |
| YouTube Edit | Long-form YouTube, 4K | 16:9 |

## The looks (making from a script)

| Look | Best for | Needs |
|---|---|---|
| Flat Explainer | Explaining how something works | Nothing extra |
| Kinetic Type + Objects | Comparisons and myth-busting | Nothing extra |
| Cinematic Story | Parables, emotion, mindset | Higgsfield (AI images) |
| Character + X-ray | Body, health and fitness | Higgsfield (AI images) |
| Pixar-style 3D | Warm, family-friendly topics | Higgsfield (AI images) |
| Brand Data Explainer | Finance, SaaS, numbers | Nothing extra |
| Clay Stop-motion | Story-led brand ads | Higgsfield (AI images + video) |
| Art Styles (36) | Art-led and "through the eras" reels | Nothing extra |

## Effects and moves (editing)

- **Effects library (8):** over the shoulder, tier list, sticker freeze, colour grade wipe, chat intro, lower
  third, transitions (whip pan, flash, circle wipe, light leak, stutter, RGB split), safe zone check (always on).
- **Marc moves:** floating UI cards, giant number behind the head, orbit of logos, orbit of videos, headline wall,
  real website card, checklist, spotlight, freeze and label, before/after slider, slow push, playing-small frame,
  kinetic typography, name behind the head, comment-keyword CTA, follow end card, platform dock.
- **Motion Design moves:** ring behind the head, shatter + colour drain, hologram clone, counting calendar,
  growth chart, posting timeline, closed-deal cards, typed comment.
- **Others:** zoom-blur face card, growing data graphic, paper collage scene, whiteboard drawing, stock B-roll,
  AI B-roll, website cutaway.

---

## How to record so it edits well

- Look at the camera, light on your face, some space above your head (big words and numbers go there).
- Do not bake in captions, zooms or music.
- Mess up a line? Pause, then say it again. Claude keeps the last take.

## If something goes wrong

| Problem | Fix |
|---|---|
| "command not found" for node, ffmpeg, uv or python | Open a new thread and ask Claude to run setup again |
| Render is slow or crashes | Close other apps. Tell Claude: "render with one worker" |
| Disk full | Delete old folders in `videos/` |
| AI voice or images fail | Check the Higgsfield connector is connected and has credits |
| Wrong word in captions or voice | Tell Claude the correct word and where it is |
| Studio "Copy" does nothing | Click "Show the request text" and copy it by hand |

## What is in this kit

| Folder | What it is |
|---|---|
| `Studio/Video-Studio.html` | The visual picker |
| `inbox/` | Your raw files |
| `videos/` | One folder per video, finished files in `output/` |
| `Client/_Template/` | Brand sheet to copy for each brand |
| `.claude/skills/` | The skills Claude follows |
| `creator-teardowns/` | Measured notes on the reference styles |
| `setup/` | The installers |
| `CLAUDE.md` | The instructions Claude reads in this folder |
