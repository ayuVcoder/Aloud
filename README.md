# Aloud — Voice-First Micro-Reader

**Aloud** is a lightweight, voice-first web application built for **PromptWars x Vantix ai**. It uses speech-first prompt engineering to transform dense text—like college notes, long articles, or passages—into natural spoken scripts and reads them aloud directly in the browser using the Web Speech API.

## Live Demo
**[Open Aloud Live](https://ayuvcoder.github.io/aloud/)**

## Why Aloud?
Most AI tools output walls of markdown text that still force you to stare at a screen. **Aloud** reshapes written content specifically for the ear—stripping formatting symbols, smoothing out robotic phrasing, and adding natural pacing so you can listen while walking, revising, or resting your eyes.

## Key Features
- **3 Speech-First AI Modes:**
  - **Podcast Host** — Conversational breakdown with a quick hook and smooth spoken transitions.
  - **Exam Revision** — Crisp, high-retention study brief structured with natural breathing pauses.
  - **Storyteller** — Calm, flowing audiobook-style narration.
- **Built-In Prompt Architecture Modal:** Click **Prompts** in the header to inspect the exact system prompts powering each reading mode.
- **Dual-Mode AI Setup (Zero Friction + Live AI):**
  - **Instant Demo Mode:** Works out of the box with pre-loaded samples—no API key required to test.
  - **Live AI Mode:** Add a free Gemini API key in **Settings** (stored locally in your browser's `localStorage`) to rewrite any custom text in real time.
- **Atmospheric, Responsive UI:** Mode-reactive ambient gradients, animated Soundwave **"l"** wordmark, pulsing Voice Orb, and a floating bottom audio dock with play/pause, stop, speed (`0.8x`–`1.5x`), and voice selection.

## Tech Stack
- **Frontend:** HTML5, CSS3 (Glassmorphism & Responsive Design), Vanilla JavaScript
- **AI Engine:** Google Gemini API (`gemini-2.5-flash`)
- **Audio Engine:** Browser Web Speech API (`window.speechSynthesis`)

## Project Structure
```text
aloud/
├── index.html   # Two-step Compose/Listen layout and modals
├── style.css    # Mode-reactive themes, glassmorphism, and mobile/desktop breakpoints
├── script.js    # System prompts, Gemini API integration, Demo fallback, and Web Speech API
└── README.md    # Project documentation
