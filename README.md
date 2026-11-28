# Aloud — Voice-First Micro-Reader

**Aloud** is a lightweight, voice-first web app built for **PromptWars x Vantix ai**. It uses speech-first prompt engineering to transform dense text—like college notes, long articles, or passages—into natural spoken scripts and reads them aloud directly in the browser using the Web Speech API.

## Key Features
- **3 Speech-First AI Modes:**
  - **Podcast Host** — Conversational breakdown with a quick hook and smooth transitions.
  - **Exam Revision** — Crisp, high-retention spoken study brief with natural pauses.
  - **Storyteller** — Calm, flowing audiobook-style narration.
- **Prompt Architecture Modal:** Built-in viewer so anyone can inspect the exact system prompts powering each mode.
- **Dual-Mode AI Setup:** Works out of the box in **Instant Demo Mode** (no API key required) and supports **Live AI Mode** via a user-supplied Gemini API key stored locally in the browser.
- **Atmospheric UI:** Mode-reactive ambient gradients, animated Soundwave "l" wordmark, pulsing Voice Orb, and a floating audio dock with speed and voice controls.

## Tech Stack
- HTML5, CSS3 (Glassmorphism & Responsive Design), Vanilla JavaScript
- Google Gemini API (`gemini-2.5-flash`)
- Browser Web Speech API (`window.speechSynthesis`)

## How to Use
1. Open the live link in Chrome, Edge, or Safari.
2. Paste your text or tap one of the quick sample chips.
3. Choose a reading mode and click **Generate & Listen**.
4. *(Optional)* Click **Demo** in the top-right corner to add a free Gemini API key from Google AI Studio for live AI rewriting on custom text.
