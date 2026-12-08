# Aloud — Voice-First AI Micro-Reader

**Turn dense text into calm, conversational spoken audio—rewritten for the ear first.**

Aloud is a zero-backend, local-first web application powered by **Google Gemini AI** and the browser-native **Web Speech API**. Instead of reading raw notes, markdown symbols, and stiff bullet points verbatim like traditional screen readers, Aloud reshapes your text into natural spoken scripts and reads them aloud with real-time sentence synchronization.

- **Live Web App:** [https://ayuvcoder.github.io/Aloud/](https://ayuvcoder.github.io/Aloud/)
- **Source Repository:** [https://github.com/ayuVcoder/Aloud](https://github.com/ayuVcoder/Aloud)

---

## How to Run Live AI (Fetch & Integrate Your Free Gemini API Key)

Aloud runs **100% client-side** in your browser with no backend server, no account sign-up, and no database. To unlock live AI rewriting on **any custom text** (lecture notes, articles, documentation, or study material), connect your own free Gemini API key in under 30 seconds:

### Step 1: Get a Free Gemini API Key
1. Open **[Google AI Studio](https://aistudio.google.com/apikey)** (or click **Get Free Key ↗** inside Aloud's **Live AI** section or **Settings** modal).
2. Sign in with any standard Google account—**no credit card required** for the free tier.
3. Click **Create API key** and copy the generated key (starts with `AIza...`).

### Step 2: Connect the Key Inside Aloud
1. Open the live application at **[ayuvcoder.github.io/Aloud](https://ayuvcoder.github.io/Aloud/)**.
2. Click the **Demo** status button in the top-right header (or click **Paste Key** in the *Unlock Live AI* section on the homepage).
3. Paste your `AIza...` key into the **Gemini API Key** input box and click **Save Key**.
4. The top-right status indicator immediately turns green and switches from **Demo** to **Live AI**.

### Step 3: Generate & Listen Live
1. Paste any custom text into the composer, pick a voice persona (**Podcast Host**, **Exam Revision**, or **Storyteller**), and click **Generate & Listen**.
2. Aloud sends your text directly from your browser to Google's Gemini API, strips raw markdown symbols for clean speech, and opens the **Listen View** studio.

> **Privacy & Key Management:** Your API key is saved strictly inside your browser's `localStorage` (`aloud_gemini_api_key`) and never leaves your device except to call Google's official Gemini endpoint (`generativelanguage.googleapis.com`). You can update or remove your key anytime by clicking **Live AI** in the top-right header and selecting **Clear Key**.

---

## Instant Demo Mode (Zero Setup & Offline Ready)

If you do not have an API key handy—or if you lose internet access after loading the page—Aloud works immediately in **Demo Mode**:

- **10 Built-In Curated Prompts:** Click the **Sample Prompts (pencil)** icon inside the composer to load pre-written examples across three categories:
  - **College Notes** (e.g., Operating Systems, DBMS, Networking concepts)
  - **Tech Articles** (architecture and developer summaries)
  - **Short Passages** (narrative and literary excerpts)
- **Pre-Engineered Scripts for All 3 Modes:** Every built-in sample includes tailored spoken scripts for *Podcast Host*, *Exam Revision*, and *Storyteller* so you can test the full voice-switching and audio-sync experience without an API key.
- **Automatic Resilience Fallback:** Even in Live AI mode, if a `429` rate limit, `503` model overload, or offline network error occurs across backup Gemini models, Aloud gracefully falls back to Demo Mode so playback is never interrupted.

---

## Key Features

### 1. Three Engineered Voice Personas
Click any voice card on the homepage to open the **Prompt Inspector** and view the exact system prompt and pacing rules used under the hood:

| Voice Mode | Speech Rate | Target Length | Style & Use Case |
| :--- | :---: | :---: | :--- |
| **Podcast Host** | `1.0x` | 120–180 words | Warm, conversational delivery with a quick hook that translates dense jargon into everyday speech. |
| **Exam Revision** | `1.05x` | 100–160 words | Crisp, high-retention study brief leading with the core concept and punchy takeaways. |
| **Storyteller** | `0.95x` | 120–180 words | Unhurried audiobook rhythm that softens abrupt phrasing for effortless listening. |

### 2. Listen View Studio
- **Spoken Script vs. Original Text Toggle:** Switch between **Spoken Script** and **Original Text** inside the reader card to compare how Aloud transformed your raw input.
- **Hybrid Word + Sentence Sync Engine:** Solves mobile Web Speech API pause/resume bugs by splitting scripts into sentence chunks and tracking `onboundary` character offsets.
- **Text-Only Glow Highlighting:** Dims inactive sentences and illuminates the currently spoken line with a mode-reactive glow while smoothly auto-scrolling.
- **Export & Voice Selection:** Choose from any available browser/OS voice in the dock dropdown, copy the script to your clipboard, or export it as a `.txt` file.

### 3. Studio Keyboard & Touch Controls
- `Space` — Play / Pause playback
- `←` / `→` — Skip to previous or next sentence
- `Click / Tap` — Tap any sentence in the script to jump playback directly to that line

### 4. Warm Obsidian Metallic UI
- **Mode-Reactive Atmosphere:** Dynamic ambient gradients shift smoothly between Indigo/Violet (*Podcast Host*), Teal/Sky (*Exam Revision*), and Amber/Rose (*Storyteller*).
- **Responsive Desktop & Mobile Design:** Features a 2-column desktop hero and sticky studio dock with scroll-spy header navigation, paired with a 60fps GPU-optimized mobile layout.

---

## Project Structure

```text
Aloud/
├── index.html    # Semantic layout, Compose View, Live AI setup guide, Listen View & modals
├── style.css     # Warm Obsidian Metallic design system, responsive grids & GPU scroll reveals
├── script.js     # Gemini API auto-fallback, Web Speech sync engine, scroll-spy & localStorage
├── samples.js    # 10 offline-ready sample texts with pre-written scripts across all 3 modes
└── README.md     # Project documentation and Live AI setup guide
```

---

## Running Locally

Aloud requires **no build tools, bundlers, or package installations**—just serve the static files over HTTP so the browser's Web Speech API and `fetch` calls run properly:

```bash
# Option 1: Using Python
python -m http.server 8000

# Option 2: Using Node.js (npx)
npx serve .
```

Then open `http://localhost:8000` in Chrome, Edge, or Brave (recommended for the widest selection of natural Web Speech API voices). You can also open `index.html` directly using **VS Code Live Server** or **Acode** on Android.

---

## Author

Built by **Ayushman Verma** ([@ayuVcoder](https://github.com/ayuVcoder))
