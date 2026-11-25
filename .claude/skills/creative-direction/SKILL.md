---
name: creative-direction
description: "Set the creative direction for a video before it is built, then judge the cut against it. Writes a one-page creative brief (the insight, the single idea, audience, goal, tone, emotional arc, hero moment, beat-by-beat intent, visual and sound language, what to avoid), offers concept routes when the story is open, gets the user's approval, hands the brief to the style skill that builds it (Vox, Warikoo, Marc, Motion-Design, Whiteboard, Higgsfield-Motion, YouTube edit), and reviews the finished cut as a creative director. Use before any new reel, ad or video unless an approved brief already exists, and whenever the user says \"creative direction\", \"creative brief\", \"concept\", \"what's the idea\", \"direct this\", \"is this on brief\", \"review it like a creative director\" or asks why a reference works. For a recreation of a reference, it reads the reference's direction (not just its craft) and records what to keep and what to adapt."
---

# Creative direction

A style skill knows *how* a video is made. This skill decides *what it is for and what it should make people feel*, before
anything is built, and checks the result against that at the end. It never generates media and spends no credits.

Files: `brief-template.md` (the one-page brief), `review-checklist.md` (the director's review), `example/` (worked briefs).
Briefs are saved in the project as `creative-brief.md`; the review as `review/director-review.md`.

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- **Name the comparison and show the real thing (Health Channel fruit vs juice, 2026-10-24):** the user replaced the hook "Same Fruit" with "Fruit Vs Juice, so that it is obvious", and flagged a juicer that had only the word FRUIT going in: "there is no fruit". Rules: a hook names both sides of the comparison literally in the first second, with both objects on screen. When a process acts on something (a juicer squeezing, a hand picking), show the real object going through it; a word may travel with the object but never stands in for it. Show the object in its correct real-world form for that process (a citrus juicer gets a half orange, cut side down on the reamer, not a whole fruit).

- **Listen before designing (client testimonial, 2026-10-23):** the user asked to "understand the words, what he's saying, the emotions behind the words; don't create graphics or motion for name's sake, it should tell the visual story". Before any graphic: write the speaker's movements and feelings in plain words (credibility, relief, confession, turn, gratitude), find the one emotional centre, and make every device a metaphor for his exact words ("stands out" = one card rising from a line; "playing small" = the frame itself shrinking). Any graphic that only repeats a word is cut.

- **Abstract shapes are not creative enough (client testimonial, 2026-10-28):** a brief built on circles, rings and lines was rejected: "think creatively, I don't want you to just draw circles and lines". Offer two or three genuinely different routes built from tangible objects tied to the speaker's words (a handmade card, real photos, a name-tag sticker that peels), not abstract diagrams. The chosen route (a handmade thank-you card on kraft paper beside her) is in `videos/testimonial-3`.

- **Tributes need power, not just tenderness (God's Warrior / Anitha song, 2026-11-14):** a v1 brief of gentle hands,
  umbrellas and hearts was sent back: "It should be a powerful visual that shows how powerful Anitha is and show how
  powerful and creative you are". Rules: when a song or story praises someone's strength, build on scale and
  transformation (a small ordinary figure whose shadow is a warrior; a colossus over storms; a name that tears through
  the page), not on soft symbols. Push the first brief bolder than feels safe. Approved v2 is in `videos/gods-warrior-vox`.

## When to run it

| Situation | What to do |
|---|---|
| New video in a named style, no brief yet | Full process (steps 1-6), approval before building |
| "Recreate this reference" | Step 2 in depth (read its direction), then a short brief: what is inherited, what adapts to the new product, what is deliberately different |
| The user hands over a finished brief or script | Fill only the gaps in the template; confirm in one line |
| A cut is ready | Step 7, the director's review, before delivery |
| The user asks "why does this reference work?" | Step 2 alone, written up for the user |

Keep it proportionate: a 30-second reel gets a half-page brief; a launch ad gets the full page. Never stall production on
questions the material already answers.

## The process

### 1. Gather (ask only what is missing)
Product or subject, audience, the one thing the viewer should do or believe after watching, platform and length, any
reference, brand assets and voice, hard constraints (budget, credits, deadline, legal). Look first in `Client/<name>/`,
the user's memory notes and earlier briefs, the brand's website, and the transcript or footage itself. If a client has a
brand spec (e.g. a testimonial client), it overrides defaults.

### 2. Read the reference for direction, not just craft
For each reference answer, in plain words:
- **Insight**: the true, slightly uncomfortable thing about the audience the video is built on.
- **Single idea**: the one sentence the whole video dramatises.
- **Proof device**: how it shows the claim instead of saying it.
- **Emotional arc**: what the viewer feels at the start, the turn and the end.
- **Hero moment**: the one frame people would screenshot or describe to a friend.
- **Tone**: three words, and three it avoids.
- **Why each beat exists**: one line per section.
- **What it avoids**: the clichés it does not use.
Craft details (colours, timings, transitions) belong to the style skill; note only those that carry the idea.

### 3. Write the brief
Use `brief-template.md`. Rules:
- **One idea.** If it needs "and", it is two videos. Write it as a sentence a viewer could repeat.
- **Specific audience.** A person in a moment ("a solo editor at 9 pm with a client cut due"), not a demographic.
- **Show, don't claim.** Every claim in the script gets a visible proof (a counter, a before/after, a reaction, a real UI).
- **Every beat earns its place.** Each beat has a job: hook, tension, proof, turn, payoff, or call to action. Cut beats without one.
- **A hero moment.** Name it, time it, and protect it in the edit (sound, framing, a beat of air around it).
- **Land the ending.** The last 3 seconds pay off the first 3 (callback, answer to the hook, or the product in use).
- **Tone with edges.** Three words it is, three it is not, each with an example of what that means on screen.
- **Original.** Never borrow a real brand's name, logo, product design or a real person's likeness unless it is the
  client's own; flag third-party marks for the user.

### 4. Offer routes when the story is open
When it is not a recreation, offer two or three concept routes, each in four lines (idea, hook, hero moment, why it fits
this audience), recommend one and say why. Do not offer routes for a recreation or when the user already chose a story.

### 5. Approval gate
Show the brief (or the routes) and wait for the user's go before spending credits or rendering. Small fixes are folded in
without a new round. Save the approved version as `creative-brief.md` in the project.

### 6. Hand off to the style skill
Add a short "build notes" block to the brief: which style skill builds it, which of that style's devices carry each beat
(e.g. Higgsfield-Motion: the agent-cursor takeover is the proof device; Vox: the collage scene for the turn; Marc: the
giant number behind the head for the hero moment), and anything the style must bend to serve the idea. The style skill
follows its own craft rules; the brief decides what matters most when they conflict.

### 7. Director's review of the cut
Before delivery, watch the render against the brief with `review-checklist.md`: frames at each beat, the hero moment at full
size, the first and last 3 seconds, the sound under speech. Score each line pass / fix, fix what fails, and write the
result to `review/director-review.md`. Report honestly what is still off.

## Which style fits which direction

| Direction | Style that carries it |
|---|---|
| A story told through a product doing the work, with a person's reaction as proof | Higgsfield-Motion |
| An explainer with a strong opinion, editorial and tactile | Vox collage |
| Data and money: one growing graphic that proves the point | Warikoo |
| Founder / creator energy, product UI as proof around the speaker | Marc |
| A client success story with a setback and a turn | Motion-Design |
| Teaching a process step by step | Whiteboard split |
| Long-form YouTube | youtube-edit |
| A course or membership sold through a "this could be you" story, with a standing CTA | Framed Story Ad (no skill yet; reading in `example/framed-story-ad-reference.md`) |

Any style can borrow one showcase move from `effects-library` when the brief has a reason for it: a before/after
pair of numbers (over-the-shoulder), a ranking (tier list), an introduction (sticker freeze or lower third), a
transformation (grade wipe), an AI-tool ad opening (chat intro), a topic turn (a transition). Name it in the
beat-by-beat intent so the build uses it on the right word; one per reel, two at most.

## Reference readings

- **Framed Story Ad (Ankur Warikoo / WebVeda "How To YouTube", 2026-10-27):** not the Warikoo data-graphic style. A
  story-to-sale ad inside a fixed branded frame. Lessons worth reusing: black and white for the struggling past self, colour
  the moment he decides (agency = colour); the face shrinks when the speaker is "small"; the hero moment is the viewer
  ("that boy is… you") on a bare panel after a hard cut; one literal shot per list item at 1–1.5 s; a second shoot marks
  the switch from story to sale; prices anchored high and rolled down to the per-day figure. Full beat-by-beat emotion
  map in `example/framed-story-ad-reference.md`.

## Shared taste (applies to every brief)

Captions never on the face; text always fits its container; no whooshes; deliver a no-music twin; keep every client's
brand spec. These come from the user's notes and are not re-litigated in a brief.
