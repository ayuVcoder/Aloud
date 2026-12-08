# Aloud — Voice-First AI Micro-Reader

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Tests](https://img.shields.io/badge/Tests-6%2F6%20Passing-brightgreen.svg)

**Turn dense text into calm, conversational spoken audio—rewritten for the ear first.**

Aloud is a zero-backend, local-first web application powered by **Google Gemini AI** and the browser-native **Web Speech API**. Instead of reading raw notes, markdown symbols, and stiff bullet points verbatim like traditional screen readers, Aloud reshapes dense text into natural spoken scripts and reads them aloud with real-time sentence sync.

- **Live App:** [https://ayuvcoder.github.io/Aloud/](https://ayuvcoder.github.io/Aloud/)

---

## Quick Start: Unlock Live AI (30 Seconds)

Aloud runs **100% client-side** in your browser with no backend, no sign-up, and no database. To rewrite any custom text live using Gemini AI:

1. **Get a Free API Key:** Open **[Google AI Studio](https://aistudio.google.com/apikey)**, sign in with a Google account (no credit card required), click **Create API key**, and copy your `AIza...` key.
2. **Connect in Aloud:** Open **[ayuvcoder.github.io/Aloud](https://ayuvcoder.github.io/Aloud/)**, click **Demo** in the top-right header (or **Paste Key** on the homepage), paste your key, and click **Save Key**. The status badge switches to **Live AI**.
3. **Generate & Listen:** Paste any notes or article, pick a voice persona, and click **Generate & Listen**.

> **Privacy:** Your API key is stored locally in your browser's `localStorage` and sent only to Google's Gemini API. Click **Live AI → Clear Key** anytime to remove it.

---

## Instant Demo Mode (Zero Setup & Offline Ready)

No API key or offline? Aloud works immediately out of the box:

- **10 Built-In Sample Prompts:** Click the **Sample Prompts (pencil)** icon in the composer to load pre-written examples across **College Notes**, **Tech Articles**, and **Short Passages**—each pre-paired with tailored scripts for all three voice modes.
- **Automatic Fallback:** If Live AI encounters a rate limit or network drop, Aloud automatically cycles backup Gemini models or falls back to Demo Mode without interrupting playback.

---

## Key Features

### Three Engineered Voice Personas
Click any voice card on the homepage to open the **Prompt Inspector** and inspect its system prompt:

| Voice Mode | Speech Rate | Style & Use Case |
| :--- | :---: | :--- |
| **Podcast Host** | `1.0x` | Warm, conversational delivery that translates dense jargon into everyday speech. |
| **Exam Revision** | `1.05x` | Crisp, high-retention study brief focused on core concepts and key takeaways. |
| **Storyteller** | `0.95x` | Unhurried audiobook rhythm that softens abrupt phrasing for effortless listening. |

### Listen View Studio
- **Spoken Script vs. Original Text:** Switch tabs inside the script card to compare your raw input with the AI-rewritten spoken script.
- **Live Sentence Sync & Tap-to-Jump:** Highlights the active sentence with auto-scroll; click or tap any line to jump playback directly there.
- **Voice & Export Options:** Pick any available browser/OS voice, copy the script to clipboard, or export as `.txt`.
- **Keyboard Controls:** `Space` (Play/Pause), `←` / `→` (Previous/Next sentence).

---

## Project Structure

```text
Aloud/
├── index.html          # Semantic layout, Compose View, Live AI setup guide & Listen View
├── style.css           # Design system, responsive grids & keyboard focus styles
├── script.js           # Gemini API auto-fallback, Web Speech sync engine & localStorage
├── samples.js          # 10 offline-ready sample texts with scripts across all 3 modes
├── package.json        # Zero-dependency Node test runner configuration (`npm test`)
├── tests/
│   └── aloud.test.js   # Automated unit, security & accessibility tests (`node:test`)
├── LICENSE             # MIT License
└── README.md           # Project documentation, Live AI setup & testing guide
```

---

## Running Locally & Tests

Aloud requires **no build tools or external packages**—serve the static files over HTTP so the browser's Web Speech API and `fetch` calls run properly:

```bash
# Serve locally on http://localhost:8000
python -m http.server 8000
```

Run the automated test suite (Node.js 18+, zero `npm install` dependencies required):

```bash
npm test
```

---

## License

Licensed under the [MIT License](LICENSE).

## Author

Built by **Ayushman Verma** ([@ayuVcoder](https://github.com/ayuVcoder))
