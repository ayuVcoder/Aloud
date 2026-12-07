/* =========================================================
   ALOUD — Core Logic, Prompt Inspector & Studio Audio Engine
   ========================================================= */

const STORAGE_KEY = "aloud_gemini_api_key";

/* 1. System Prompts & Specs (Single source of truth) */
const MODES = {
  podcast: {
    label: "Podcast Host",
    rate: 1.0,
    specs: ["1.0x Natural Pace", "120–180 Words", "Zero Markdown"],
    prompt:
      "You are a warm, engaging podcast host. Rewrite the provided text into a natural, conversational spoken script (120–180 words). Start with a quick 1-sentence hook, break down any dense jargon into everyday language, and use smooth spoken transitions. Output plain spoken text only—no markdown, no bullet points, no stage directions, and no hashtags."
  },
  revision: {
    label: "Exam Revision",
    rate: 1.05,
    specs: ["1.05x Brisk Pace", "100–160 Words", "Zero Markdown"],
    prompt:
      "You are a sharp, high-retention study coach. Distill the provided text into a clear, structured spoken revision brief (100–160 words). Lead with the core concept, cover only the key takeaways in short, punchy sentences, and end with a single memorable takeaway line. Use periods and short paragraphs to create natural pauses. Output plain spoken text only—no markdown, no symbols, and no bullet characters."
  },
  storyteller: {
    label: "Storyteller",
    rate: 0.95,
    specs: ["0.95x Calm Pace", "120–180 Words", "Zero Markdown"],
    prompt:
      "You are a calm, expressive audiobook narrator. Transform the provided text into smooth, flowing spoken prose (120–180 words) with gentle rhythm and vivid clarity. Soften abrupt or robotic sentences so they feel effortless to listen to. Output plain spoken text only—no markdown, no lists, and no formatting symbols."
  }
};

/* 2. App State */
const state = {
  mode: "podcast",
  inspectedMode: "podcast",
  activeCategory: "notes",
  activeSample: null,
  currentScript: "",
  chunks: [],
  chunkIndex: 0,
  charOffset: 0,
  sessionId: 0,
  voices: [],
  isSpeaking: false,
  isPaused: false
};

/* 3. DOM Elements */
const els = {
  body: document.body,
  composeView: document.getElementById("composeView"),
  listenView: document.getElementById("listenView"),
  composerShell: document.querySelector(".composer-shell"),
  inputText: document.getElementById("inputText"),
  wordCount: document.getElementById("wordCount"),
  sampleMenuBtn: document.getElementById("sampleMenuBtn"),
  sampleMenuBackdrop: document.getElementById("sampleMenuBackdrop"),
  sampleMenu: document.getElementById("sampleMenu"),
  sampleTabs: document.querySelectorAll(".sample-tab"),
  sampleMenuList: document.getElementById("sampleMenuList"),
  clearTextBtn: document.getElementById("clearTextBtn"),
  modePills: document.querySelectorAll(".mode-pill"),
  generateBtn: document.getElementById("generateBtn"),
  btnLabel: document.querySelector("#generateBtn .btn-label"),
  voiceCards: document.querySelectorAll(".voice-card"),
  promptInspectorModal: document.getElementById("promptInspectorModal"),
  inspectorCard: document.getElementById("inspectorCard"),
  inspectorTitle: document.getElementById("inspectorTitle"),
  inspectorSpecs: document.getElementById("inspectorSpecs"),
  inspectorPromptText: document.getElementById("inspectorPromptText"),
  tryVoiceBtn: document.getElementById("tryVoiceBtn"),
  backToEditBtn: document.getElementById("backToEditBtn"),
  copyScriptBtn: document.getElementById("copyScriptBtn"),
  downloadScriptBtn: document.getElementById("downloadScriptBtn"),
  listenModeBtns: document.querySelectorAll(".listen-mode-btn"),
  playbackStatus: document.getElementById("playbackStatus"),
  progressBarFill: document.getElementById("progressBarFill"),
  timeElapsed: document.getElementById("timeElapsed"),
  sentenceCounter: document.getElementById("sentenceCounter"),
  timeTotal: document.getElementById("timeTotal"),
  prevChunkBtn: document.getElementById("prevChunkBtn"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  nextChunkBtn: document.getElementById("nextChunkBtn"),
  stopBtn: document.getElementById("stopBtn"),
  voiceSelect: document.getElementById("voiceSelect"),
  scriptOutput: document.getElementById("scriptOutput"),
  demoNotice: document.getElementById("demoNotice"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  settingsModal: document.getElementById("settingsModal"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  saveKeyBtn: document.getElementById("saveKeyBtn"),
  clearKeyBtn: document.getElementById("clearKeyBtn"),
  apiStatusDot: document.getElementById("apiStatusDot"),
  apiStatusLabel: document.getElementById("apiStatusLabel")
};

/* =========================================================
   Initialization & Mode Sync
   ========================================================= */
function init() {
  renderSampleList(state.activeCategory);
  syncApiStatus();
  updateWordCount();
  loadVoices();
  bindEvents();

  if (els.stopBtn) els.stopBtn.textContent = "Stop";

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

function setMode(mode) {
  if (!MODES[mode]) return;
  state.mode = mode;
  els.body.dataset.mode = mode;

  els.modePills.forEach((p) => {
    const active = p.dataset.mode === mode;
    p.classList.toggle("active", active);
    p.setAttribute("aria-checked", String(active));
  });

  els.listenModeBtns.forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });
}

function getApiKey() {
  return (localStorage.getItem(STORAGE_KEY) || "").trim();
}

function syncApiStatus() {
  const key = getApiKey();
  const isLive = Boolean(key);
  els.apiStatusDot.classList.toggle("live", isLive);
  els.apiStatusLabel.textContent = isLive ? "Live AI" : "Demo";
  els.apiKeyInput.value = key;
}

/* =========================================================
   Categorized Sample Menu & Prompt Inspector Modal
   ========================================================= */
function renderSampleList(category) {
  if (typeof SAMPLE_LIBRARY === "undefined" || !SAMPLE_LIBRARY[category]) return;
  const items = SAMPLE_LIBRARY[category].items || [];

  els.sampleMenuList.innerHTML = items
    .map(
      (item) => `
      <button type="button" class="sample-item" data-category="${category}" data-id="${item.id}">
        <svg class="sample-item-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
        </svg>
        <span class="sample-item-title">${item.title}</span>
      </button>`
    )
    .join("");
}

function openSampleMenu() {
  els.sampleMenu.hidden = false;
  els.sampleMenuBackdrop.hidden = false;
  els.sampleMenuBtn.setAttribute("aria-expanded", "true");
  els.sampleMenuBtn.classList.add("active");
}

function closeSampleMenu() {
  els.sampleMenu.hidden = true;
  els.sampleMenuBackdrop.hidden = true;
  els.sampleMenuBtn.setAttribute("aria-expanded", "false");
  els.sampleMenuBtn.classList.remove("active");
}

function openPromptInspector(mode) {
  const info = MODES[mode];
  if (!info) return;
  state.inspectedMode = mode;
  els.inspectorCard.dataset.inspectTheme = mode;
  els.inspectorTitle.textContent = info.label;
  els.inspectorPromptText.textContent = info.prompt;
  els.inspectorSpecs.innerHTML = info.specs
    .map((s) => `<span class="spec-chip">${s}</span>`)
    .join("");
  els.tryVoiceBtn.textContent = `Try ${info.label}`;
  els.promptInspectorModal.hidden = false;
}

/* =========================================================
   Event Listeners
   ========================================================= */
function bindEvents() {
  els.inputText.addEventListener("input", () => {
    state.activeSample = null;
    updateWordCount();
  });

  els.sampleMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    els.sampleMenu.hidden ? openSampleMenu() : closeSampleMenu();
  });

  els.sampleMenuBackdrop.addEventListener("click", closeSampleMenu);

  els.sampleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const cat = tab.dataset.category;
      state.activeCategory = cat;
      els.sampleTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderSampleList(cat);
    });
  });

  els.sampleMenuList.addEventListener("click", (e) => {
    const btn = e.target.closest(".sample-item");
    if (!btn || typeof SAMPLE_LIBRARY === "undefined") return;
    const found = (SAMPLE_LIBRARY[btn.dataset.category]?.items || []).find(
      (i) => i.id === btn.dataset.id
    );
    if (!found) return;
    state.activeSample = found;
    els.inputText.value = found.raw;
    updateWordCount();
    closeSampleMenu();
  });

  els.clearTextBtn.addEventListener("click", () => {
    els.inputText.value = "";
    state.activeSample = null;
    updateWordCount();
    els.inputText.focus();
  });

  els.modePills.forEach((pill) => {
    pill.addEventListener("click", () => setMode(pill.dataset.mode));
  });

  els.voiceCards.forEach((card) => {
    card.addEventListener("click", () => openPromptInspector(card.dataset.inspectMode));
  });

  els.tryVoiceBtn.addEventListener("click", () => {
    setMode(state.inspectedMode);
    els.promptInspectorModal.hidden = true;
    els.composerShell.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  els.generateBtn.addEventListener("click", handleGenerate);

  els.backToEditBtn.addEventListener("click", () => {
    stopSpeech();
    els.listenView.hidden = true;
    els.composeView.hidden = false;
  });

  els.listenModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.mode;
      if (nextMode === state.mode) return;
      stopSpeech();
      setMode(nextMode);
      handleGenerate();
    });
  });

  els.copyScriptBtn.addEventListener("click", async () => {
    if (!state.currentScript) return;
    try {
      await navigator.clipboard.writeText(state.currentScript);
      els.copyScriptBtn.textContent = "Copied!";
      setTimeout(() => (els.copyScriptBtn.textContent = "Copy Script"), 1600);
    } catch {
      els.copyScriptBtn.textContent = "Copy failed";
      setTimeout(() => (els.copyScriptBtn.textContent = "Copy Script"), 1600);
    }
  });

  els.downloadScriptBtn.addEventListener("click", downloadScriptTxt);
  els.prevChunkBtn.addEventListener("click", prevChunk);
  els.playPauseBtn.addEventListener("click", togglePlayPause);
  els.nextChunkBtn.addEventListener("click", nextChunk);
  els.stopBtn.addEventListener("click", stopSpeech);

  els.scriptOutput.addEventListener("click", (e) => {
    const span = e.target.closest(".sentence-span");
    if (!span) return;
    const idx = Number(span.dataset.index);
    if (Number.isNaN(idx)) return;
    state.chunkIndex = idx;
    state.charOffset = 0;
    state.isPaused = false;
    speakCurrentChunk();
  });

  els.voiceSelect.addEventListener("change", () => {
    if (state.isSpeaking && !state.isPaused) speakCurrentChunk();
  });

  els.openSettingsBtn.addEventListener("click", () => (els.settingsModal.hidden = false));

  document.querySelectorAll(".icon-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).hidden = true;
    });
  });

  [els.promptInspectorModal, els.settingsModal].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  document.addEventListener("click", (e) => {
    if (
      !els.sampleMenu.hidden &&
      !els.sampleMenu.contains(e.target) &&
      !els.sampleMenuBtn.contains(e.target)
    ) {
      closeSampleMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.sampleMenu.hidden) closeSampleMenu();
      els.promptInspectorModal.hidden = true;
      els.settingsModal.hidden = true;
      return;
    }

    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    const modalOpen = !els.settingsModal.hidden || !els.promptInspectorModal.hidden;

    if (!els.listenView.hidden && !isTyping && !modalOpen) {
      if (e.code === "Space") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevChunk();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextChunk();
      }
    }
  });

  els.saveKeyBtn.addEventListener("click", () => {
    const val = els.apiKeyInput.value.trim();
    val ? localStorage.setItem(STORAGE_KEY, val) : localStorage.removeItem(STORAGE_KEY);
    syncApiStatus();
    els.settingsModal.hidden = true;
  });

  els.clearKeyBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    els.apiKeyInput.value = "";
    syncApiStatus();
  });
}

function updateWordCount() {
  const trimmed = els.inputText.value.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  els.wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
  if (els.clearTextBtn) els.clearTextBtn.disabled = !trimmed;
}

/* =========================================================
   AI Generation + Instant Demo Mode Fallback
   ========================================================= */
async function handleGenerate() {
  const rawText = els.inputText.value.trim();
  if (!rawText) {
    els.inputText.focus();
    return;
  }

  closeSampleMenu();
  setLoading(true);
  if (!els.listenView.hidden) {
    els.playbackStatus.textContent = "Shaping voice...";
  }

  let script = "";
  let noticeMsg = "";
  const apiKey = getApiKey();

  if (apiKey) {
    try {
      script = await callGeminiAPI(apiKey, MODES[state.mode].prompt, rawText);
    } catch (err) {
      console.warn("Gemini API fallback triggered:", err);
      script = buildDemoScript(rawText);
      noticeMsg = `Live AI failed (${err.message}) — showing Demo Mode fallback.`;
    }
  } else {
    await new Promise((r) => setTimeout(r, 380));
    script = buildDemoScript(rawText);
    noticeMsg = "Demo Mode active — add a free Gemini API key in Settings for live AI rewriting on custom text.";
  }

  setLoading(false);
  openListenView(script, noticeMsg);
}

async function callGeminiAPI(apiKey, systemPrompt, userText) {
  const listRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );
  if (!listRes.ok) throw new Error(`Model lookup failed: ${listRes.status}`);

  const listData = await listRes.json();
  const candidates = (listData.models || [])
    .filter(
      (m) =>
        (m.supportedGenerationMethods || []).includes("generateContent") &&
        /gemini/i.test(m.name) &&
        !/image|tts|audio|live|vision|embedding|aqa|robotics|computer/i.test(m.name)
    )
    .sort((a, b) => {
      const score = (n) => (/flash-lite/i.test(n) ? 0 : /flash/i.test(n) ? 1 : 2);
      return score(a.name) - score(b.name);
    })
    .slice(0, 4);

  if (!candidates.length) throw new Error("No compatible text Gemini model found");

  let lastError = "Unknown error";

  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/${model.name}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nText to rewrite:\n${userText}` }]
          }
        ],
        generationConfig: { temperature: 0.7 }
      })
    });

    if (response.ok) {
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.replace(/[*#_`>-]/g, "").trim();
    } else {
      let detail = `${response.status}`;
      try {
        const errData = await response.json();
        if (errData?.error?.message) detail = `${response.status}: ${errData.error.message}`;
      } catch {}
      lastError = `${model.name} — ${detail}`;
      if (response.status === 503 || response.status === 429) continue;
      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
}

function buildDemoScript(rawText) {
  if (state.activeSample && state.activeSample.scripts?.[state.mode]) {
    return state.activeSample.scripts[state.mode];
  }
  const cleaned = rawText.replace(/[*#_`]/g, "").replace(/\s+/g, " ").trim();
  if (state.mode === "podcast") return `Here is a quick spoken take on what you shared. ${cleaned}`;
  if (state.mode === "revision") return `Key revision brief. ${cleaned} Keep that core idea in mind.`;
  return cleaned;
}

function setLoading(loading) {
  els.generateBtn.classList.toggle("is-loading", loading);
  els.btnLabel.textContent = loading ? "Shaping your script..." : "Generate & Listen";
}

function openListenView(script, noticeMsg) {
  state.currentScript = script;
  state.chunks = splitIntoChunks(script);
  renderScriptChunks(state.chunks);

  if (noticeMsg) {
    els.demoNotice.textContent = noticeMsg;
    els.demoNotice.hidden = false;
  } else {
    els.demoNotice.hidden = true;
  }

  els.composeView.hidden = true;
  els.listenView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });

  speakScript(script, 0);
}

function downloadScriptTxt() {
  if (!state.currentScript) return;
  const blob = new Blob([state.currentScript], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `aloud-${state.mode}-script.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* =========================================================
   Live Sentence Highlighting, Auto-Scroll & Progress Bar
   ========================================================= */
function renderScriptChunks(chunks) {
  els.scriptOutput.innerHTML = chunks
    .map((chunk, idx) => `<span class="sentence-span" data-index="${idx}">${chunk}</span>`)
    .join(" ");
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem < 10 ? "0" : ""}${rem}s`;
}

function countWords(str) {
  return str.trim() ? str.trim().split(/\s+/).length : 0;
}

function updateProgressUI(activeIdx, isFinished = false) {
  const total = state.chunks.length;
  const wps = 2.6 * (MODES[state.mode]?.rate || 1.0);
  const totalWords = state.chunks.reduce((sum, c) => sum + countWords(c), 0);
  const totalSec = totalWords / wps;

  let elapsedWords = 0;
  const limit = isFinished ? total : Math.min(activeIdx, total);
  for (let i = 0; i < limit; i++) {
    elapsedWords += countWords(state.chunks[i]);
  }
  const elapsedSec = isFinished ? totalSec : elapsedWords / wps;
  const pct = total ? (isFinished ? 100 : (activeIdx / total) * 100) : 0;

  els.progressBarFill.style.width = `${pct}%`;
  els.timeElapsed.textContent = formatSeconds(elapsedSec);
  els.timeTotal.textContent = formatSeconds(totalSec);
  els.sentenceCounter.textContent = `${isFinished ? total : Math.min(activeIdx + 1, total)} / ${total}`;

  const spans = els.scriptOutput.querySelectorAll(".sentence-span");
  const hasHighlight = !isFinished && (state.isSpeaking || state.isPaused);
  els.scriptOutput.classList.toggle("is-tracking", hasHighlight);

  spans.forEach((span, idx) => {
    const isActive = hasHighlight && idx === activeIdx;
    span.classList.toggle("active-sentence", isActive);
    if (isActive) {
      span.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

/* =========================================================
   Web Speech API (Hybrid Word + Sentence Tracking Engine)
   ========================================================= */
let activeUtterance = null;
let speakTimer = null;

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;

  state.voices = voices;
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const list = englishVoices.length ? englishVoices : voices;

  els.voiceSelect.innerHTML = list
    .map((v) => `<option value="${v.name}">${v.name} (${v.lang})</option>`)
    .join("");
}

function splitIntoChunks(text) {
  const matches = text.match(/[^.!?]+[.!?]*(\s|$)/g);
  if (!matches) return [text];
  return matches.map((s) => s.trim()).filter(Boolean);
}

function speakScript(text, startIndex = 0) {
  if (!("speechSynthesis" in window)) {
    els.playbackStatus.textContent = "Speech synthesis is not supported in this browser.";
    return;
  }

  state.chunks = splitIntoChunks(text);
  state.chunkIndex = startIndex;
  state.charOffset = 0;
  state.isPaused = false;
  speakCurrentChunk();
}

function speakCurrentChunk() {
  if (!("speechSynthesis" in window)) return;

  clearTimeout(speakTimer);

  if (state.chunkIndex >= state.chunks.length) {
    state.isSpeaking = false;
    state.isPaused = false;
    state.chunkIndex = 0;
    state.charOffset = 0;
    updatePlaybackUI("Finished listening", "Replay", false);
    updateProgressUI(state.chunks.length, true);
    return;
  }

  state.sessionId += 1;
  const currentSession = state.sessionId;
  state.isSpeaking = true;
  state.isPaused = false;
  updatePlaybackUI("Speaking...", "Pause", true);
  updateProgressUI(state.chunkIndex, false);

  window.speechSynthesis.cancel();

  speakTimer = setTimeout(() => {
    if (currentSession !== state.sessionId || state.isPaused) return;

    const fullSentence = state.chunks[state.chunkIndex];
    const baseOffset = state.charOffset;
    const textToSpeak = fullSentence.slice(baseOffset).trim();

    if (!textToSpeak) {
      state.chunkIndex += 1;
      state.charOffset = 0;
      speakCurrentChunk();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = MODES[state.mode]?.rate || 1.0;

    const chosenVoice = state.voices.find((v) => v.name === els.voiceSelect.value);
    if (chosenVoice) utterance.voice = chosenVoice;

    utterance.onboundary = (event) => {
      if (currentSession !== state.sessionId || state.isPaused) return;
      if (typeof event.charIndex === "number") {
        state.charOffset = baseOffset + event.charIndex;
      }
    };

    utterance.onend = () => {
      if (currentSession !== state.sessionId || state.isPaused) return;
      state.chunkIndex += 1;
      state.charOffset = 0;
      speakCurrentChunk();
    };

    utterance.onerror = (event) => {
      if (currentSession !== state.sessionId) return;
      if (event.error === "canceled" || event.error === "interrupted") return;
      state.isSpeaking = false;
      state.isPaused = false;
      updatePlaybackUI("Ready to listen", "Play", false);
    };

    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }, 50);
}

function prevChunk() {
  if (!state.chunks.length) return;
  state.chunkIndex = Math.max(0, state.chunkIndex - 1);
  state.charOffset = 0;
  state.isPaused = false;
  speakCurrentChunk();
}

function nextChunk() {
  if (!state.chunks.length) return;
  if (state.chunkIndex < state.chunks.length - 1) {
    state.chunkIndex += 1;
    state.charOffset = 0;
    state.isPaused = false;
    speakCurrentChunk();
  }
}

function togglePlayPause() {
  if (!("speechSynthesis" in window)) return;

  if (state.isPaused) {
    state.isPaused = false;
    speakCurrentChunk();
    return;
  }

  if (state.isSpeaking) {
    clearTimeout(speakTimer);
    state.isPaused = true;
    state.isSpeaking = false;
    state.sessionId += 1;
    window.speechSynthesis.cancel();
    updatePlaybackUI("Paused", "Resume", false);
    updateProgressUI(state.chunkIndex, false);
    return;
  }

  speakScript(state.currentScript, 0);
}

function stopSpeech() {
  clearTimeout(speakTimer);
  state.sessionId += 1;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  state.isSpeaking = false;
  state.isPaused = false;
  state.chunkIndex = 0;
  state.charOffset = 0;
  updatePlaybackUI("Ready to listen", "Play", false);
  updateProgressUI(0, false);
}

function updatePlaybackUI(statusText, btnText, speakingAnimation) {
  els.playbackStatus.textContent = statusText;
  els.playPauseBtn.textContent = btnText;
  els.body.classList.toggle("is-speaking", speakingAnimation);
}

init();
