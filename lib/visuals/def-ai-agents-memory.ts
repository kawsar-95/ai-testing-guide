import type { VisualDef } from "./defs.ts";

/** The text of the agent memory visual. */
export const DEF: VisualDef = {
  id: "ai-agents-memory",
  title: { en: "Monday's note, Tuesday's session", bn: "সোমবারের নোট, মঙ্গলবারের সেশন" },
  promise: {
    en: "Follow a CSV preference into a memory file, then watch a rule vanish from the window and come back through CLAUDE.md.",
    bn: "একটা CSV পছন্দকে মেমরি ফাইলে যেতে দেখুন, তারপর দেখুন একটা নিয়ম window থেকে হারায় আর CLAUDE.md দিয়ে ফিরে আসে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Monday: a preference", bn: "সোমবার: একটা পছন্দ" },
      body: {
        en: "A user says: “I always want test reports as CSV.” The text sits in the context window, the short-term memory of this session. This is the page's invented example.",
        bn: "একজন ব্যবহারকারী বলেন: “আমি সবসময় test report CSV-তে চাই।” কথাটা context window-এ থাকে, যা এই session-এর short-term memory। এটা পেজের বানানো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Preference in the window", bn: "window-এ পছন্দটা" } }],
    },
    {
      title: { en: "Write a memory file", bn: "মেমরি ফাইল লেখা" },
      body: {
        en: "The agent calls the memory tool and saves the note in a file under /memories. This is long-term memory, outside the window. The file count is an example number.",
        bn: "Agent memory tool ডেকে নোটটা /memories-এর একটা ফাইলে save করে। এটা window-এর বাইরের long-term memory। ফাইলের সংখ্যা একটা নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "prefs.md under /memories", bn: "/memories-এ prefs.md" } }],
    },
    {
      title: { en: "Tuesday: empty window", bn: "মঙ্গলবার: খালি window" },
      body: {
        en: "A new session starts with a fresh window. Monday's chat is gone. Only what the harness loads is there: Claude Code loads CLAUDE.md at the start of every session. The percent is an example.",
        bn: "নতুন session নতুন window দিয়ে শুরু হয়। সোমবারের chat নেই। শুধু harness যা load করে তা আছে: Claude Code প্রতি session-এর শুরুতে CLAUDE.md load করে। শতাংশটা নমুনা।",
      },
      changed: [{ kind: "change", text: { en: "Window is new and almost empty", bn: "window নতুন, প্রায় খালি" } }, { kind: "add", text: { en: "CLAUDE.md loaded", bn: "CLAUDE.md লোড হলো" } }],
    },
    {
      title: { en: "Read memory first", bn: "আগে মেমরি পড়া" },
      body: {
        en: "With the memory tool on, Claude checks its memory directory before it starts a task. It calls view on /memories, finds prefs.md, and the preference is back in the window.",
        bn: "Memory tool চালু থাকলে Claude কাজ শুরুর আগে তার memory ফোল্ডার দেখে। সে /memories-এ view চালায়, prefs.md পায়, আর পছন্দটা window-এ ফিরে আসে।",
      },
      changed: [{ kind: "change", text: { en: "Preference read back", bn: "পছন্দ আবার পড়া হলো" } }],
    },
    {
      title: { en: "CSV report sent", bn: "CSV report পাঠানো" },
      body: {
        en: "The agent answers with a CSV, though nobody said it on Tuesday. The model did not remember. The harness and a tool put the text back in front of it.",
        bn: "Agent CSV পাঠায়, যদিও মঙ্গলবার কেউ বলেনি। Model মনে রাখেনি। Harness আর একটা tool লেখাটা আবার তার সামনে রেখেছে।",
      },
      changed: [{ kind: "add", text: { en: "CSV report to the user", bn: "ব্যবহারকারীকে CSV report" } }],
    },
    {
      title: { en: "Friday: a long run", bn: "শুক্রবার: লম্বা কাজ" },
      body: {
        en: "A long debugging session fills the window. In the first message the user said: “never touch the payments folder.” Use the switch to choose where this rule lives. Fill is an example.",
        bn: "একটা লম্বা debugging session window ভরে ফেলে। প্রথম message-এ ব্যবহারকারী বলেছিলেন: “payments ফোল্ডার কখনো ছোঁবে না।” সুইচ দিয়ে নিয়মটা কোথায় থাকবে বেছে নিন। ভরা অংশ নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Window nearly full", bn: "window প্রায় ভরা" } }, { kind: "add", text: { en: "The payments rule", bn: "payments নিয়ম" } }],
    },
    {
      title: { en: "Compaction", bn: "কম্প্যাকশন" },
      body: {
        en: "The harness compacts the window: it writes a summary of the older history and frees space. The summary is all that stays of the chat. Specific early instructions can be lost.",
        bn: "Harness window compact করে: পুরোনো history-র একটা summary লিখে জায়গা খালি করে। chat-এর শুধু summary-টা থাকে। শুরুর নির্দিষ্ট নির্দেশ হারাতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "Window holds a summary only", bn: "window-এ শুধু সারাংশ" } }],
    },
    {
      title: { en: "Where the rule lives", bn: "নিয়ম কোথায় থাকে" },
      body: {
        en: "Rule in the first message: gone from the summary. Rule in CLAUDE.md: Claude reads it again from disk, so it survives. Flip the switch to compare both.",
        bn: "নিয়ম প্রথম message-এ থাকলে: summary থেকে হারায়। নিয়ম CLAUDE.md-তে থাকলে: Claude আবার disk থেকে পড়ে, তাই টিকে থাকে। সুইচ বদলে দুটো মিলিয়ে দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "CLAUDE.md rule read from disk", bn: "disk থেকে CLAUDE.md নিয়ম" } }, { kind: "change", text: { en: "First-message rule is lost", bn: "প্রথম message-এর নিয়ম হারায়" } }],
    },
  ],
  learn: [
    { text: { en: "Short-term memory is the window", bn: "short-term memory হলো window" }, step: 0 },
    { text: { en: "Long-term memory is a store the agent writes to", bn: "long-term memory এমন store, যাতে agent লেখে" }, step: 1 },
    { text: { en: "A new session starts with an empty window", bn: "নতুন session খালি window দিয়ে শুরু হয়" }, step: 2 },
    { text: { en: "Only what is loaded or read back returns", bn: "যা লোড বা আবার পড়া হয়, শুধু তাই ফেরে" }, step: 3 },
    { text: { en: "Rules that must last belong in CLAUDE.md", bn: "যে নিয়ম থাকতে হবে তা CLAUDE.md-তে রাখুন" }, step: 7 },
  ],
  recap: {
    en: "The model remembers nothing by itself. Only what the harness loads or a tool reads back returns. After compaction, a rule given in chat is lost, and a rule in CLAUDE.md is read again from disk.",
    bn: "Model নিজে কিছু মনে রাখে না। শুধু harness যা লোড করে বা tool যা আবার পড়ে, তাই ফেরে। compaction-এর পর chat-এ দেওয়া নিয়ম হারায়, আর CLAUDE.md-এর নিয়ম আবার disk থেকে পড়া হয়।",
  },
};
