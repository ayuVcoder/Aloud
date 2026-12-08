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
  originalText: "",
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
  playbackStatus: document.getElementById("playbackStatus"),
  prevChunkBtn: document.getElementById("prevChunkBtn"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  nextChunkBtn: document.getElementById("nextChunkBtn"),
  stopBtn: document.getElementById("stopBtn"),
  voiceSelect: document.getElementById("voiceSelect"),
  scriptTabs: document.querySelectorAll(".script-tab"),
  scriptOutput: document.getElementById("scriptOutput"),
  originalTextOutput: document.getElementById("originalTextOutput"),
  demoNotice: document.getElementById("demoNotice"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  openSettingsInlineBtn: document.getElementById("openSettingsInlineBtn"),
  settingsModal: document.getElementById("settingsModal"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  saveKeyBtn: document.getElementById("saveKeyBtn"),
  clearKeyBtn: document.getElementById("clearKeyBtn"),
  apiStatusDot: document.getElementById("apiStatusDot"),
  apiStatusLabel: document.getElementById("apiStatusLabel")
};

const COPY_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
const CHECK_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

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
}

function setScriptTab(tabName) {
  const showOriginal = tabName === "original";
  els.scriptTabs.forEach((tab) => {
    const active = tab.dataset.scriptTab === tabName;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  if (els.scriptOutput) els.scriptOutput.hidden = showOriginal;
  if (els.originalTextOutput) els.originalTextOutput.hidden = !showOriginal;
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
    els.composerShell.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  els.generateBtn.addEventListener("click", handleGenerate);

  els.backToEditBtn.addEventListener("click", () => {
    stopSpeech();
    els.body.classList.remove("is-listening-view");
    els.listenView.hidden = true;
    els.composeView.hidden = false;
  });

  els.scriptTabs.forEach((tab) => {
    tab.addEventListener("click", () => setScriptTab(tab.dataset.scriptTab));
  });

  els.copyScriptBtn.addEventListener("click", async () => {
    if (!state.currentScript) return;
    try {
      await navigator.clipboard.writeText(state.currentScript);
      els.copyScriptBtn.innerHTML = CHECK_ICON_SVG;
      els.copyScriptBtn.title = "Copied!";
      setTimeout(() => {
        els.copyScriptBtn.innerHTML = COPY_ICON_SVG;
        els.copyScriptBtn.title = "Copy script";
      }, 1600);
    } catch {
      els.copyScriptBtn.title = "Copy failed";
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
  if (els.openSettingsInlineBtn) {
    els.openSettingsInlineBtn.addEventListener("click", () => (els.settingsModal.hidden = false));
  }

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

  state.originalText = rawText;
  closeSampleMenu();
  setLoading(true);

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

  if (els.originalTextOutput) {
    els.originalTextOutput.textContent = state.originalText;
  }
  setScriptTab("spoken");

  if (noticeMsg) {
    els.demoNotice.textContent = noticeMsg;
    els.demoNotice.hidden = false;
  } else {
    els.demoNotice.hidden = true;
  }

  els.body.classList.add("is-listening-view");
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
   Live Sentence Glowing Highlight & Auto-Scroll
   ========================================================= */
function renderScriptChunks(chunks) {
  els.scriptOutput.textContent = "";
  chunks.forEach((chunk, idx) => {
    const span = document.createElement("span");
    span.className = "sentence-span";
    span.dataset.index = String(idx);
    span.textContent = chunk;
    els.scriptOutput.appendChild(span);
    if (idx < chunks.length - 1) {
      els.scriptOutput.appendChild(document.createTextNode(" "));
    }
  });
}

function updateHighlightUI(activeIdx, isFinished = false) {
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
    updateHighlightUI(state.chunks.length, true);
    return;
  }

  state.sessionId += 1;
  const currentSession = state.sessionId;
  state.isSpeaking = true;
  state.isPaused = false;
  updatePlaybackUI("Speaking...", "Pause", true);
  updateHighlightUI(state.chunkIndex, false);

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
    updateHighlightUI(state.chunkIndex, false);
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
  updateHighlightUI(0, false);
}

function updatePlaybackUI(statusText, btnText, speakingAnimation) {
  els.playbackStatus.textContent = statusText;
  els.playPauseBtn.textContent = btnText;
  els.body.classList.toggle("is-speaking", speakingAnimation);
}

init();

/* =========================================================
   Before & After Mobile Toggle
   ========================================================= */
(function initBeforeAfterToggle() {
  const baTabs = document.querySelectorAll(".ba-tab");
  const baPanels = document.querySelectorAll("[data-ba-panel]");
  baTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.ba;
      baTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      baPanels.forEach((panel) => {
        panel.classList.toggle("active-ba", panel.dataset.baPanel === target);
      });
    });
  });
})();

/* =========================================================
   Scroll-Aware Sticky Header
   ========================================================= */
(function initStickyHeader() {
  const header = document.querySelector(".app-header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* =========================================================
   Desktop Header Scroll-Spy (Active Section Highlight)
   ========================================================= */
(function initHeaderScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll(".header-links a[href^='#']"));
  if (!navLinks.length) return;

  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  const updateActiveLink = () => {
    if (document.body.classList.contains("is-listening-view")) return;

    const scrollPos = window.scrollY + 150;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    let current = null;

    if (atBottom && sections.length) {
      current = sections[sections.length - 1];
    } else {
      for (const item of sections) {
        if (scrollPos >= item.el.offsetTop) {
          current = item;
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", Boolean(current && current.link === link));
    });
  };

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  window.addEventListener("resize", updateActiveLink, { passive: true });
  updateActiveLink();
})();

/* =========================================================
   GPU-Accelerated Section Scroll Reveal
   ========================================================= */
(function initScrollReveal() {
  const targets = document.querySelectorAll(".home-section");
  if (!targets.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => {
    el.classList.add("reveal-ready");
    observer.observe(el);
  });
})();
