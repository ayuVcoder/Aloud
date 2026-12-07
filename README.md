# Aloud — Voice-First Micro-Reader

**Aloud** is a voice-first web application that rewrites dense college notes, articles, and short passages into calm, natural spoken audio. Powered by the **Google Gemini API** and the browser's **Web Speech API**, it works out of the box in offline Demo Mode or with your own free Gemini API key.

**Live Demo:** [https://ayuvcoder.github.io/Aloud/](https://ayuvcoder.github.io/Aloud/)

---

## Features

### 1. Three Speech-First Voice Modes
Every mode strips markdown symbols, bullet points, and robotic phrasing so the audio sounds natural:
- **Podcast Host (`1.0x`):** Warm, conversational delivery that breaks dense jargon into everyday language.
- **Exam Revision (`1.05x`):** Sharp, high-retention study briefs focused on core concepts and crisp takeaways.
- **Storyteller (`0.95x`):** Calm, unhurried audiobook rhythm for effortless listening.

### 2. Zero-Friction AI & Offline Demo Mode
- **Instant Demo Mode:** Ships with **10 categorized demo prompts** across *College Notes* (3), *Tech Articles* (3), and *Short Passages* (4)—each with pre-engineered scripts for all three voice modes.
- **Live AI Mode:** Add a free Gemini API key in **Settings** (saved strictly in your browser's `localStorage`) to rewrite any custom text in real time.
- **Smart API Auto-Fallback:** Automatically filters for text-compatible Gemini models and cycles through fallback models if a `429` or `503` error occurs.

### 3. Clean Composer & Interactive Homepage
- **Categorized Prompt Menu:** Tap the pen icon to browse samples via a desktop popover or a thumb-friendly mobile bottom sheet, alongside a one-tap clear-text button and live word counter.
- **Interactive Prompt Inspector:** Click any card in the *Three Voices, Every Moment* section (**"Inside the prompt"**) to inspect its pacing specs, view the exact live system prompt, and switch to that voice in one click.

### 4. Studio Listen View
- **Adaptive Layout:** 2-column Studio layout on desktop (anchored orb, progress, and controls on the left; editorial script on the right) and a clean stacked layout on mobile.
- **Hybrid Word + Sentence Speech Engine:** Tracks both sentence chunks and word-boundary offsets for reliable Pause/Resume across desktop and mobile browsers.
- **Live Sentence Highlighting & Auto-Scroll:** Highlights the active sentence as it speaks, smoothly scrolls it into view, and lets you tap any sentence to jump straight to it.
- **Full Playback Controls:** Inline mode switcher (*Podcast / Revision / Storyteller*), slim progress bar with estimated listen time and sentence counter, Previous/Next sentence skip arrows, system voice selector, **Copy Script**, and **`.txt` Download**.
- **Desktop Keyboard Shortcuts:**
  - `Space` — Play / Pause
  - `←` / `→` — Previous / Next sentence
  - `Esc` — Close open menus or modals

---

## Project Structure

```text
Aloud/
├── index.html    # App markup, homepage showcase, studio listen view & modals
├── style.css     # Mode-reactive glassmorphic themes & responsive breakpoints
├── script.js     # Gemini API fallback, prompt inspector & Web Speech engine
├── samples.js    # Modular library of 10 categorized demo prompts & scripts
└── README.md     # Project documentation
