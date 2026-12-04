/* =========================================================
   ALOUD — Core Logic, Prompt Architecture & Web Speech API
   ========================================================= */

const STORAGE_KEY = "aloud_gemini_api_key";

/* 1. System Prompts (Single source of truth for API + Judges Modal) */
const MODES = {
  podcast: {
    label: "Podcast Host",
    rate: 1.0,
    prompt:
      "You are a warm, engaging podcast host. Rewrite the provided text into a natural, conversational spoken script (120–180 words). Start with a quick 1-sentence hook, break down any dense jargon into everyday language, and use smooth spoken transitions. Output plain spoken text only—no markdown, no bullet points, no stage directions, and no hashtags."
  },
  revision: {
    label: "Exam Revision",
    rate: 1.05,
    prompt:
      "You are a sharp, high-retention study coach. Distill the provided text into a clear, structured spoken revision brief (100–160 words). Lead with the core concept, cover only the key takeaways in short, punchy sentences, and end with a single memorable takeaway line. Use periods and short paragraphs to create natural pauses. Output plain spoken text only—no markdown, no symbols, and no bullet characters."
  },
  storyteller: {
    label: "Storyteller",
    rate: 0.95,
    prompt:
      "You are a calm, expressive audiobook narrator. Transform the provided text into smooth, flowing spoken prose (120–180 words) with gentle rhythm and vivid clarity. Soften abrupt or robotic sentences so they feel effortless to listen to. Output plain spoken text only—no markdown, no lists, and no formatting symbols."
  }
};

/* 2. Pre-Loaded Demo Samples & Pre-Engineered Spoken Scripts */
const SAMPLES = {
  notes: {
    raw: "The Domain Name System (DNS) translates human-readable domain names like example.com into machine-readable IP addresses. When you type a URL, your browser checks its local cache, then queries a recursive resolver, which walks the hierarchy from root servers to TLD servers and finally the authoritative nameserver to return the IP address.",
    scripts: {
      podcast:
        "Ever wondered how your browser knows where to go when you type a website name? That is the Domain Name System doing the heavy lifting behind the scenes. Computers do not actually remember names like example dot com—they only talk in numbered IP addresses. So the moment you hit enter, your browser checks its own memory first. If it comes up empty, it asks a helper called a recursive resolver to track down the address. That resolver hops from the root servers, down to the top-level domain servers, and finally to the authoritative server that holds the exact answer. Seconds later, your page loads.",
      revision:
        "Core concept: DNS translates human-readable domain names into machine-readable IP addresses. Here is the exact lookup order. First, the browser checks its local cache. Second, if not found, it asks a recursive resolver. Third, the resolver queries the root server. Fourth, it moves to the TLD server, such as dot com. Fifth, it reaches the authoritative nameserver, which returns the final IP address. Key takeaway: Think of DNS as the internet's phonebook, moving step by step from broad directories to the exact number.",
      storyteller:
        "Every time you type a familiar website name into your browser, a quiet journey begins across the internet. Because machines speak only in numbers, the Domain Name System steps in as a gentle translator. Your browser glances first at its own recent memory, hoping the answer is already waiting there. When it is not, a recursive resolver sets off through a layered hierarchy—passing from the root servers to the top-level domains, until it reaches the authoritative server holding the true IP address, bringing the page silently to your screen."
    }
  },
  article: {
    raw: "Most AI tools still force users to stare at walls of generated text. Voice-first interfaces change the relationship completely: by rewriting dense information for the ear rather than the eye, users can absorb articles, study notes, and briefs while walking, commuting, or resting their eyes.",
    scripts: {
      podcast:
        "Let's be honest—most AI tools just give you more text to read on a screen you have already been staring at all day. That is why voice-first AI feels like such a breath of fresh air. Instead of dumping a wall of paragraphs in front of you, it reshapes the information specifically for listening. Suddenly, catching up on a long article or reviewing your notes does not require sitting at a desk. You can take it on a walk, listen on your commute, and give your eyes a well-earned break.",
      revision:
        "Core concept: Voice-first AI shifts information consumption from reading screens to listening. Key points to remember. Traditional AI tools output dense walls of text, increasing screen fatigue. Voice-first tools rewrite content for the ear, using shorter phrasing and natural rhythm. This enables hands-free learning during commutes, walks, or rest. Key takeaway: Designing for the ear turns passive screen time into effortless, mobile audio.",
      storyteller:
        "For years, artificial intelligence has spoken to us almost entirely through glowing walls of text, asking for more of our tired eyes. A voice-first interface offers a quieter alternative. By reshaping dense passages into natural spoken language, it frees our attention from the screen. Articles, notes, and ideas become something you can carry along on an evening walk or a quiet commute, letting the mind absorb them at its own unhurried pace."
    }
  },
  story: {
    raw: "Rain tapped steadily against the hostel window as the power flickered off across the block. Inside, a single desk lamp running on backup battery cast a warm circle over scattered notebooks, turning a stressful night before finals into a strangely peaceful quiet.",
    scripts: {
      podcast:
        "Picture this: it is the night before finals, rain is tapping steadily against the hostel window, and suddenly the power cuts out across the whole block. Normally, that is pure panic. Yet inside the room, one small desk lamp on backup battery throws a warm circle of light across the scattered notebooks. And somehow, all that exam stress melts away into a strangely peaceful quiet.",
      revision:
        "Scene summary: A sudden power cut during a rainy night before exams shifts the mood from stress to calm. Key details: Steady rain on the hostel window. Block-wide power outage. A single battery-powered desk lamp illuminating scattered notebooks. Core theme: Small, quiet moments of focus can turn high-pressure nights into peaceful ones.",
      storyteller:
        "Rain tapped steadily against the hostel window as the power flickered and faded across the block. For a moment, the room fell into shadow. Then a single desk lamp, humming softly on its backup battery, cast a warm circle of light over the scattered notebooks. What had felt like a restless night before finals settled, all at once, into a strangely peaceful quiet."
    }
  }
};

/* 3. App State */
const state = {
  mode: "podcast",
  activeSampleKey: null,
  currentScript: "",
  chunks: [],
  chunkIndex: 0,
  charOffset: 0,
  sessionId: 0,
  voices: [],
  isSpeaking: false,
  isPaused: false
};

/* 4. DOM Elements */
const els = {
  body: document.body,
  composeView: document.getElementById("composeView"),
  listenView: document.getElementById("listenView"),
  inputText: document.getElementById("inputText"),
  wordCount: document.getElementById("wordCount"),
  chips: document.querySelectorAll(".chip"),
  modePills: document.querySelectorAll(".mode-pill"),
  generateBtn: document.getElementById("generateBtn"),
  btnLabel: document.querySelector("#generateBtn .btn-label"),
  backToEditBtn: document.getElementById("backToEditBtn"),
  activeModeBadge: document.getElementById("activeModeBadge"),
  copyScriptBtn: document.getElementById("copyScriptBtn"),
  playbackStatus: document.getElementById("playbackStatus"),
  scriptOutput: document.getElementById("scriptOutput"),
  demoNotice: document.getElementById("demoNotice"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  stopBtn: document.getElementById("stopBtn"),
  voiceSelect: document.getElementById("voiceSelect"),
  openPromptsBtn: document.getElementById("openPromptsBtn"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  promptsModal: document.getElementById("promptsModal"),
  settingsModal: document.getElementById("settingsModal"),
  promptArchitectureList: document.getElementById("promptArchitectureList"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  saveKeyBtn: document.getElementById("saveKeyBtn"),
  clearKeyBtn: document.getElementById("clearKeyBtn"),
  apiStatusDot: document.getElementById("apiStatusDot"),
  apiStatusLabel: document.getElementById("apiStatusLabel")
};

/* =========================================================
   Initialization
   ========================================================= */
function init() {
  renderPromptArchitecture();
  syncApiStatus();
  loadVoices();
  bindEvents();

  if (els.stopBtn) els.stopBtn.textContent = "Stop";

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

function renderPromptArchitecture() {
  els.promptArchitectureList.innerHTML = Object.values(MODES)
    .map(
      (m) => `
      <div class="prompt-item">
        <h3>${m.label}</h3>
        <p>${m.prompt}</p>
      </div>`
    )
    .join("");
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
   Event Listeners
   ========================================================= */
function bindEvents() {
  els.inputText.addEventListener("input", () => {
    state.activeSampleKey = null;
    updateWordCount();
  });

  els.chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.sample;
      if (!SAMPLES[key]) return;
      state.activeSampleKey = key;
      els.inputText.value = SAMPLES[key].raw;
      updateWordCount();
    });
  });

  els.modePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const mode = pill.dataset.mode;
      state.mode = mode;
      els.body.dataset.mode = mode;

      els.modePills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("active", active);
        p.setAttribute("aria-checked", String(active));
      });
    });
  });

  els.generateBtn.addEventListener("click", handleGenerate);

  els.backToEditBtn.addEventListener("click", () => {
    stopSpeech();
    els.listenView.hidden = true;
    els.composeView.hidden = false;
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

  els.playPauseBtn.addEventListener("click", togglePlayPause);
  els.stopBtn.addEventListener("click", stopSpeech);

  els.voiceSelect.addEventListener("change", () => {
    if (state.isSpeaking && !state.isPaused) {
      speakCurrentChunk();
    }
  });

  els.openPromptsBtn.addEventListener("click", () => (els.promptsModal.hidden = false));
  els.openSettingsBtn.addEventListener("click", () => (els.settingsModal.hidden = false));

  document.querySelectorAll(".icon-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).hidden = true;
    });
  });

  [els.promptsModal, els.settingsModal].forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  els.saveKeyBtn.addEventListener("click", () => {
    const val = els.apiKeyInput.value.trim();
    if (val) {
      localStorage.setItem(STORAGE_KEY, val);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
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
  const words = els.inputText.value.trim().split(/\s+/).filter(Boolean).length;
  els.wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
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
    await new Promise((r) => setTimeout(r, 450));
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
  if (!listRes.ok) {
    throw new Error(`Model lookup failed: ${listRes.status}`);
  }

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

  if (!candidates.length) {
    throw new Error("No compatible text Gemini model found");
  }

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
  if (state.activeSampleKey && SAMPLES[state.activeSampleKey]) {
    return SAMPLES[state.activeSampleKey].scripts[state.mode];
  }

  const cleaned = rawText.replace(/[*#_`]/g, "").replace(/\s+/g, " ").trim();
  if (state.mode === "podcast") {
    return `Here is a quick spoken take on what you shared. ${cleaned}`;
  }
  if (state.mode === "revision") {
    return `Key revision brief. ${cleaned} Keep that core idea in mind.`;
  }
  return cleaned;
}

function setLoading(loading) {
  els.generateBtn.classList.toggle("is-loading", loading);
  els.btnLabel.textContent = loading ? "Shaping your script..." : "Generate & Listen";
}

function openListenView(script, noticeMsg) {
  state.currentScript = script;
  els.activeModeBadge.textContent = MODES[state.mode].label;
  els.scriptOutput.textContent = script;

  if (noticeMsg) {
    els.demoNotice.textContent = noticeMsg;
    els.demoNotice.hidden = false;
  } else {
    els.demoNotice.hidden = true;
  }

  els.composeView.hidden = true;
  els.listenView.hidden = false;

  speakScript(script);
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
    return;
  }

  state.sessionId += 1;
  const currentSession = state.sessionId;
  state.isSpeaking = true;
  state.isPaused = false;
  updatePlaybackUI("Speaking...", "Pause", true);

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
    return;
  }

  speakScript(state.currentScript, 0);
}

function stopSpeech() {
  clearTimeout(speakTimer);
  state.sessionId += 1;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  state.isSpeaking = false;
  state.isPaused = false;
  state.chunkIndex = 0;
  state.charOffset = 0;
  updatePlaybackUI("Ready to listen", "Play", false);
}

function updatePlaybackUI(statusText, btnText, speakingAnimation) {
  els.playbackStatus.textContent = statusText;
  els.playPauseBtn.textContent = btnText;
  els.body.classList.toggle("is-speaking", speakingAnimation);
}

init();

   
