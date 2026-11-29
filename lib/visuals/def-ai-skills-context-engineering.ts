import type { VisualDef } from "./defs.ts";

/** The text of the context-engineering visual. Window and part sizes are example numbers. */
export const DEF: VisualDef = {
  id: "ai-skills-context-engineering",
  title: { en: "Fill the context window wisely", bn: "context window বুদ্ধি করে ভরুন" },
  promise: {
    en: "See the window fill with prompts and files, and watch accuracy slip when it is stuffed.",
    bn: "window কীভাবে prompt আর ফাইলে ভরে তা দেখুন, আর ঠাসা হলে নির্ভুলতা কীভাবে কমে তা লক্ষ করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "An empty window", bn: "খালি window" },
      body: {
        en: "The context window is all the text the model can refer to, and the answer counts too. A new session starts empty. The sizes here are example numbers.",
        bn: "context window হলো মডেলের দেখার মতো সব টেক্সট, আর উত্তরটাও এর মধ্যে গোনা হয়। নতুন session খালি দিয়ে শুরু হয়। এখানকার আকারগুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Window: 200k tokens (example)", bn: "window: 200k টোকেন (উদাহরণ)" } }],
    },
    {
      title: { en: "System prompt and tools", bn: "সিস্টেম prompt ও টুল" },
      body: {
        en: "The system prompt and the tool definitions take space before you type a word. Both are always in the window.",
        bn: "আপনি একটা শব্দ লেখার আগেই সিস্টেম prompt আর টুলের সংজ্ঞা জায়গা নেয়। দুটোই সবসময় window-এ থাকে।",
      },
      changed: [{ kind: "add", text: { en: "System prompt, tool definitions", bn: "সিস্টেম prompt, টুলের সংজ্ঞা" } }],
    },
    {
      title: { en: "CLAUDE.md loads", bn: "CLAUDE.md লোড হয়" },
      body: {
        en: "CLAUDE.md files load at the start of every conversation. They carry your standing context. The docs suggest less than 200 lines each, because longer files use more space.",
        bn: "প্রতিটা কথোপকথনের শুরুতে CLAUDE.md ফাইল লোড হয়। এগুলো আপনার স্থায়ী context বয়ে আনে। ডকস প্রতিটা ফাইল 200 লাইনের কম রাখতে বলে, কারণ বড় ফাইল বেশি জায়গা নেয়।",
      },
      changed: [{ kind: "add", text: { en: "CLAUDE.md: standing context", bn: "CLAUDE.md: স্থায়ী context" } }],
    },
    {
      title: { en: "Messages pile up", bn: "মেসেজ জমতে থাকে" },
      body: {
        en: "Every message takes space, with its tool results, images and documents. A long chat fills the window turn by turn. Example numbers.",
        bn: "প্রতিটা মেসেজ জায়গা নেয়, সঙ্গে তার টুলের ফলাফল, ছবি ও ডকুমেন্টও। লম্বা চ্যাট পালা করে window ভরে ফেলে। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Messages: 25k (example)", bn: "মেসেজ: 25k (উদাহরণ)" } }],
    },
    {
      title: { en: "Documents go on top", bn: "ওপরে ডকুমেন্ট" },
      body: {
        en: "Now paste background documents, for example a whole wiki export. Move the slider to change how much. Watch the used share and the accuracy chips.",
        bn: "এবার পটভূমির ডকুমেন্ট পেস্ট করুন, যেমন পুরো wiki export। কতটা, তা স্লাইডার দিয়ে বদলান। ব্যবহৃত অংশ আর নির্ভুলতার চিপ লক্ষ করুন।",
      },
      changed: [{ kind: "add", text: { en: "Documents: slider sets size", bn: "ডকুমেন্ট: স্লাইডারে আকার" } }, { kind: "change", text: { en: "Slider: try 10% to 100%", bn: "স্লাইডার: 10% থেকে 100%" } }],
    },
    {
      title: { en: "Context rot", bn: "context rot: নির্ভুলতা কমে" },
      body: {
        en: "As the token count grows, accuracy and recall drop. The docs call this context rot. A fuller window is not a better one. The accuracy curve is an example shape.",
        bn: "token সংখ্যা বাড়লে নির্ভুলতা আর মনে রাখার ক্ষমতা কমে। ডকস একে context rot বলে। ভরা window মানে ভালো window নয়। নির্ভুলতার রেখাটা একটা উদাহরণ।",
      },
      changed: [{ kind: "change", text: { en: "Accuracy falls as the window fills", bn: "window ভরলে নির্ভুলতা কমে" } }],
    },
    {
      title: { en: "Trim to what matters", bn: "দরকারটুকু রাখুন" },
      body: {
        en: "Keep only what the model needs for most tasks. Add the rest per task. Here the documents shrink to 20% of the window, and accuracy comes back.",
        bn: "বেশিরভাগ কাজে মডেলের যা লাগে শুধু তা রাখুন। বাকিটা প্রতিটা কাজের সময় যোগ করুন। এখানে ডকুমেন্ট window-এর 20%-এ নামে, আর নির্ভুলতা ফিরে আসে।",
      },
      changed: [{ kind: "change", text: { en: "Documents cut to 20%", bn: "ডকুমেন্ট কেটে 20%" } }, { kind: "change", text: { en: "Accuracy recovers", bn: "নির্ভুলতা ফেরে" } }],
    },
    {
      title: { en: "Imports cost space", bn: "import-এ জায়গা লাগে" },
      body: {
        en: "CLAUDE.md can pull in a file with @path/to/import. This does not save space, because the imported file loads too. Here it adds 30k (example).",
        bn: "CLAUDE.md `@path/to/import` দিয়ে একটা ফাইল টেনে আনতে পারে। এতে জায়গা বাঁচে না, কারণ সেই ফাইলও লোড হয়। এখানে সেটা 30k যোগ করে (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "@import file: +30k (example)", bn: "@import ফাইল: +30k (উদাহরণ)" } }],
    },
  ],
  learn: [
    { text: { en: "What fills the context window", bn: "context window কী দিয়ে ভরে" }, step: 3 },
    { text: { en: "Why CLAUDE.md should stay short", bn: "CLAUDE.md কেন ছোট রাখতে হয়" }, step: 2 },
    { text: { en: "What context rot is", bn: "context rot কী" }, step: 5 },
    { text: { en: "Why trimming helps", bn: "ছাঁটাই কেন কাজে লাগে" }, step: 6 },
    { text: { en: "An @ import still loads the file", bn: "@ import করলেও ফাইল লোড হয়" }, step: 7 },
  ],
  recap: {
    en: "Everything in the window takes space, and the answer needs space too. A fuller window lowers accuracy (context rot), and an @ import does not save space. The sizes and the curve are example numbers.",
    bn: "window-এর সবকিছু জায়গা নেয়, আর উত্তরেরও জায়গা লাগে। ভরা window নির্ভুলতা কমায় (context rot), আর @ import জায়গা বাঁচায় না। আকার আর রেখাটা উদাহরণ সংখ্যা।",
  },
};
