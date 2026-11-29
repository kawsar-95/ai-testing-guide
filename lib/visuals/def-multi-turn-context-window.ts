import type { VisualDef } from "./defs.ts";

/** The text of the multi-turn context-window visual. */
export const DEF: VisualDef = {
  id: "multi-turn-context-window",
  title: { en: "The early turn that falls out of the window", bn: "যে প্রথম টার্ন উইন্ডো থেকে পড়ে যায়" },
  promise: {
    en: "Add turns until the first message drops out and the bot forgets the order number, then try the scratchpad.",
    bn: "টার্ন যোগ করুন, যতক্ষণ না প্রথম বার্তা বাইরে পড়ে আর বট অর্ডার নম্বর ভুলে যায়; তারপর স্ক্র্যাচপ্যাড চালিয়ে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Turn 1: the fact", bn: "টার্ন ১: তথ্যটা" },
      body: {
        en: "The user says “my order number is 1001”. The request for turn 1 holds 1 user message and 0 assistant messages.",
        bn: "ব্যবহারকারী বলে “আমার অর্ডার নম্বর 1001”। টার্ন ১-এর অনুরোধে ১টা user বার্তা আর ০টা assistant বার্তা আছে।",
      },
      changed: [{ kind: "add", text: { en: "Turn 1: order 1001", bn: "টার্ন ১: অর্ডার 1001" } }],
    },
    {
      title: { en: "Turns add tokens", bn: "টার্ন টোকেন বাড়ায়" },
      body: {
        en: "Each request sends the history. The request for turn 3 holds 3 user and 2 assistant messages, alternating. Every turn uses tokens (example numbers: 80 each).",
        bn: "প্রতিটা অনুরোধ ইতিহাস পাঠায়। টার্ন ৩-এর অনুরোধে ৩টা user আর ২টা assistant বার্তা, পর্যায়ক্রমে। প্রতিটা টার্ন টোকেন খায় (নমুনা সংখ্যা: ৮০ করে)।",
      },
      changed: [{ kind: "add", text: { en: "Turn 3: 3 user, 2 assistant", bn: "টার্ন ৩: ৩ user, ২ assistant" } }, { kind: "change", text: { en: "Tokens: 240 / 1000", bn: "টোকেন: 240 / 1000" } }],
    },
    {
      title: { en: "The window fills", bn: "উইন্ডো ভরে যায়" },
      body: {
        en: "The context window limits how much history fits. In this example it holds 1,000 tokens, so 12 turns of 80 tokens fit. That is 960 tokens. Example numbers.",
        bn: "context window সীমা ঠিক করে কতটা ইতিহাস ঢোকে। এই উদাহরণে সীমা 1000 টোকেন, তাই ৮০ টোকেনের ১২টা টার্ন ধরে: ৯৬০ টোকেন। নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Window: 12 turns, 960 tokens", bn: "উইন্ডো: ১২ টার্ন, 960 টোকেন" } }],
    },
    {
      title: { en: "Oldest turn drops out", bn: "সবচেয়ে পুরোনো টার্ন বাদ" },
      body: {
        en: "Turn 13 does not fit with turn 1. Turn 1 leaves the window, so the bot no longer has order 1001. Nothing reports it: it fails silently. This run has no scratchpad.",
        bn: "টার্ন ১৩ আর টার্ন ১ একসাথে ধরে না। টার্ন ১ বাইরে চলে যায়, তাই বটের কাছে আর অর্ডার 1001 নেই। কিছুই জানায় না: নীরবে ব্যর্থ। এই রানে স্ক্র্যাচপ্যাড নেই।",
      },
      changed: [{ kind: "change", text: { en: "Turn 1 left the window", bn: "টার্ন ১ উইন্ডো ছেড়েছে" } }, { kind: "change", text: { en: "Order id: forgotten, no error", bn: "অর্ডার id: ভোলা, ত্রুটি নেই" } }],
    },
    {
      title: { en: "Scratchpad keeps it", bn: "স্ক্র্যাচপ্যাড রেখে দেয়" },
      body: {
        en: "The scratchpad holds facts extracted along the way, like the order id. It saved 1001 once, so the answer survives after turn 1 is gone. Switch it off to compare.",
        bn: "স্ক্র্যাচপ্যাড পথে বের করা তথ্য রাখে, যেমন অর্ডার id। সে একবার 1001 রেখেছে, তাই টার্ন ১ চলে গেলেও উত্তর টিকে থাকে। তুলনা করতে বন্ধ করুন।",
      },
      changed: [{ kind: "add", text: { en: "Scratchpad: order_id = 1001", bn: "স্ক্র্যাচপ্যাড: order_id = 1001" } }],
    },
    {
      title: { en: "A correction wins", bn: "সংশোধনই জেতে" },
      body: {
        en: "The user says “sorry, 1002”. The policy here: a later correction overrides the earlier value. The bot now uses 1002, and the test checks that 1001 is not in the answer.",
        bn: "ব্যবহারকারী বলে “sorry, 1002”। এখানকার policy: পরের সংশোধন আগের মানের ওপর প্রাধান্য পায়। বট এখন 1002 ব্যবহার করে, আর টেস্ট দেখে উত্তরে 1001 নেই।",
      },
      changed: [{ kind: "change", text: { en: "Order id: 1001 → 1002", bn: "অর্ডার id: 1001 → 1002" } }],
    },
    {
      title: { en: "New conversation id", bn: "নতুন conversation id" },
      body: {
        en: "A new conversation id means an empty history. The request holds one message and the old order id is gone. A reused id would leak state, and the bot would act on a stale order.",
        bn: "নতুন conversation id মানে খালি ইতিহাস। অনুরোধে ১টা বার্তা থাকে আর পুরোনো অর্ডার id নেই। একই id আবার ব্যবহার করলে state leak হয়, আর বট পুরোনো অর্ডারে কাজ করে।",
      },
      changed: [{ kind: "change", text: { en: "History: 1 message, empty", bn: "ইতিহাস: ১টা বার্তা, খালি" } }, { kind: "change", text: { en: "Scratchpad cleared", bn: "স্ক্র্যাচপ্যাড মুছে গেছে" } }],
    },
  ],
  learn: [
    { text: { en: "Turn t sends t user and t-1 assistant messages", bn: "টার্ন t পাঠায় t টা user আর t-1 টা assistant বার্তা" }, step: 1 },
    { text: { en: "Why a full window pushes out old turns", bn: "ভরা উইন্ডো কেন পুরোনো টার্ন বাইরে ঠেলে দেয়" }, step: 3 },
    { text: { en: "Why the truncation fails silently", bn: "truncation কেন নীরবে ব্যর্থ হয়" }, step: 3 },
    { text: { en: "How a scratchpad keeps a fact", bn: "স্ক্র্যাচপ্যাড কীভাবে তথ্য ধরে রাখে" }, step: 4 },
    { text: { en: "What a new conversation id should do", bn: "নতুন conversation id কী করা উচিত" }, step: 6 },
  ],
  recap: {
    en: "A fact said once is lost silently when its turn leaves the window, unless the scratchpad stored it. The limit and the token counts here are example numbers.",
    bn: "একবার বলা তথ্য নীরবে হারিয়ে যায় যখন তার টার্ন উইন্ডো ছাড়ে, যদি না স্ক্র্যাচপ্যাড সেটা রেখে দেয়। এখানকার সীমা আর টোকেন সংখ্যা নমুনা।",
  },
};
