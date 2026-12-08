const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const rootDir = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const css = fs.readFileSync(path.join(rootDir, "style.css"), "utf8");
const scriptCode = fs.readFileSync(path.join(rootDir, "script.js"), "utf8");
const samplesCode = fs.readFileSync(path.join(rootDir, "samples.js"), "utf8");

function loadSampleLibrary() {
  const context = {};
  vm.createContext(context);
  vm.runInContext(`${samplesCode}\nthis.SAMPLE_LIBRARY = SAMPLE_LIBRARY;`, context);
  return context.SAMPLE_LIBRARY;
}

function loadCoreFunctions() {
  const splitMatch = scriptCode.match(/function splitIntoChunks\(text\)\s*\{[\s\S]*?\n\}/);
  const modesMatch = scriptCode.match(/const MODES = \{[\s\S]*?\n\};/);
  assert.ok(splitMatch, "splitIntoChunks must exist in script.js");
  assert.ok(modesMatch, "MODES configuration must exist in script.js");

  const context = {};
  vm.createContext(context);
  vm.runInContext(`${modesMatch[0]}\n${splitMatch[0]}\nthis.MODES = MODES; this.splitIntoChunks = splitIntoChunks;`, context);
  return context;
}

test("1. Required repository, license, and config files exist", () => {
  for (const file of ["index.html", "style.css", "script.js", "samples.js", "README.md", "LICENSE", "package.json"]) {
    assert.ok(fs.existsSync(path.join(rootDir, file)), `Missing required file: ${file}`);
  }
});

test("2. Sample library contains all 3 categories and 10 complete prompt entries", () => {
  const library = loadSampleLibrary();
  const categories = ["notes", "articles", "passages"];
  let totalItems = 0;

  for (const category of categories) {
    assert.ok(library[category], `Missing category: ${category}`);
    assert.ok(Array.isArray(library[category].items), `${category}.items must be an array`);

    for (const item of library[category].items) {
      totalItems += 1;
      assert.ok(item.id && item.title && item.raw, `Incomplete sample item in ${category}`);
      assert.ok(item.scripts.podcast.length > 40, `Missing podcast script for ${item.id}`);
      assert.ok(item.scripts.revision.length > 40, `Missing revision script for ${item.id}`);
      assert.ok(item.scripts.storyteller.length > 40, `Missing storyteller script for ${item.id}`);
    }
  }

  assert.equal(totalItems, 10, "Expected 10 curated demo prompts across all categories");
});

test("3. Sentence chunking splits prose cleanly into spoken segments", () => {
  const { splitIntoChunks } = loadCoreFunctions();
  const sample = "First sentence here. Second sentence follows! Is there a third sentence?";
  const chunks = splitIntoChunks(sample);

  assert.equal(chunks.length, 3);
  assert.equal(chunks[0], "First sentence here.");
  assert.equal(chunks[1], "Second sentence follows!");
  assert.equal(chunks[2], "Is there a third sentence?");
});

test("4. Voice personas define valid speech rates and plain-text prompt constraints", () => {
  const { MODES } = loadCoreFunctions();
  for (const modeKey of ["podcast", "revision", "storyteller"]) {
    const mode = MODES[modeKey];
    assert.ok(mode, `Missing mode: ${modeKey}`);
    assert.ok(mode.rate >= 0.8 && mode.rate <= 1.3, `Speech rate out of range for ${modeKey}`);
    assert.match(mode.prompt, /plain spoken text only/i);
  }
});

test("5. Security invariants hold across HTML and JavaScript", () => {
  assert.doesNotMatch(scriptCode, /AIza[0-9A-Za-z_-]{35}/, "No hardcoded Gemini API keys allowed");
  assert.doesNotMatch(scriptCode, /scriptOutput\.innerHTML\s*=/, "Must not assign user text via innerHTML");
  assert.match(html, /rel="noopener noreferrer"/, "External links must use rel=noopener noreferrer");
});

test("6. Accessibility and responsive layout invariants hold across HTML and CSS", () => {
  assert.match(html, /aria-live="polite"/, "Status updates must expose aria-live region");
  assert.match(html, /role="radiogroup"/, "Voice persona selector must expose radiogroup semantics");
  assert.match(css, /:focus-visible/, "CSS must define a :focus-visible outline for keyboard users");
  assert.match(css, /@media\s*\(/, "CSS must include responsive media queries");
});
