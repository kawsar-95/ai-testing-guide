import type { VisualDef } from "./defs.ts";

/** The text of the model-routing visual. Numbers marked as example are not on the page. */
export const DEF: VisualDef = {
  id: "ai-model-routing",
  title: { en: "Send easy work to the cheap model", bn: "সহজ কাজ সস্তা মডেলে পাঠান" },
  promise: {
    en: "Move the share of simple questions routed to Haiku and watch daily cost fall, then see a cascade catch a bad cheap answer.",
    bn: "Haiku-তে যাওয়া সহজ প্রশ্নের ভাগ বদলান, দৈনিক খরচ কমতে দেখুন, তারপর দেখুন ক্যাসকেড কীভাবে সস্তা মডেলের খারাপ উত্তর ধরে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Everything to Opus", bn: "সবকিছু Opus-এ" },
      body: {
        en: "A support chatbot answers 50,000 questions a day. Every question goes to Claude Opus 5.5, the strong model. At $4 / $20 per million tokens, an example question of 1,000 in and 300 out costs $0.01.",
        bn: "একটা সাপোর্ট চ্যাটবট দিনে 50,000 প্রশ্নের উত্তর দেয়। প্রতিটা প্রশ্ন শক্তিশালী মডেল Claude Opus 5.5-এ যায়। উদাহরণ: 1,000 ইনপুট ও 300 আউটপুট টোকেনের প্রশ্নে $0.01 লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Every question to Opus", bn: "প্রতিটা প্রশ্ন Opus-এ" } }, { kind: "add", text: { en: "About $500 a day", bn: "দিনে প্রায় $500" } }],
    },
    {
      title: { en: "Router with rules", bn: "নিয়মসহ রাউটার" },
      body: {
        en: "The team adds a router. Code looks at each request (its type, its length) and picks a model. A rule router is cheap and easy to test. Nothing is routed yet.",
        bn: "দল একটা রাউটার যোগ করে। কোড প্রতিটা রিকুয়েস্টের ধরন ও দৈর্ঘ্য দেখে একটা মডেল বাছাই করে। নিয়মের রাউটার সস্তা এবং টেস্ট করা সহজ। এখনো কিছু রাউট হয়নি।",
      },
      changed: [{ kind: "add", text: { en: "Router with rules", bn: "নিয়মসহ রাউটার" } }],
    },
    {
      title: { en: "Simple goes to Haiku", bn: "সহজ যায় Haiku-তে" },
      body: {
        en: "Order status and password reset are simple, high-volume tasks. They go to Claude Haiku 5.5, from $0.10 / $0.50 per million tokens. Use the slider to move the share (example start: 80 %).",
        bn: "অর্ডার স্ট্যাটাস ও পাসওয়ার্ড রিসেট সহজ, বেশি পরিমাণের কাজ। এগুলো Claude Haiku 5.5-এ যায়। স্লাইডার (slider) দিয়ে ভাগ বদলান (উদাহরণ: 80 % দিয়ে শুরু)।",
      },
      changed: [{ kind: "add", text: { en: "Simple questions to Haiku", bn: "সহজ প্রশ্ন Haiku-তে" } }, { kind: "change", text: { en: "Daily cost falls", bn: "দৈনিক খরচ কমে" } }],
    },
    {
      title: { en: "Hard goes to Opus", bn: "কঠিন যায় Opus-এ" },
      body: {
        en: "Refund disputes and complaints go to Opus. But Haiku sometimes fails, and nobody notices. Example numbers: 10 % of Haiku answers are bad, so fewer questions are solved.",
        bn: "রিফান্ড নিয়ে বিরোধ ও অভিযোগ Opus-এ যায়। কিন্তু Haiku কখনো ব্যর্থ হয়, আর কেউ টের পায় না। উদাহরণ সংখ্যা: Haiku-র 10 % উত্তর খারাপ, তাই কম প্রশ্ন সমাধান হয়।",
      },
      changed: [{ kind: "add", text: { en: "Hard questions to Opus", bn: "কঠিন প্রশ্ন Opus-এ" } }, { kind: "add", text: { en: "Solved a day drops", bn: "দিনে সমাধান কমে" } }],
    },
    {
      title: { en: "Check fails: cascade", bn: "চেক ব্যর্থ: ক্যাসকেড" },
      body: {
        en: "Add a cascade: Haiku answers first. If the answer fails a check, for example no order number, the request goes again to Opus. Example: 10 % fail. Every question is solved, at an extra cost.",
        bn: "ক্যাসকেড (cascade) যোগ করুন: আগে Haiku উত্তর দেয়। উত্তর চেকে ফেল করলে, যেমন অর্ডার নম্বর নেই, রিকুয়েস্টটা আবার Opus-এ যায়। উদাহরণ: 10 % ব্যর্থ। সব প্রশ্ন সমাধান হয়, বাড়তি খরচে।",
      },
      changed: [{ kind: "add", text: { en: "Check, then retry on Opus", bn: "চেক, তারপর Opus-এ আবার" } }, { kind: "change", text: { en: "All questions solved", bn: "সব প্রশ্ন সমাধান" } }],
    },
    {
      title: { en: "Cost per solved task", bn: "প্রতি সমাধানের খরচ" },
      body: {
        en: "Compare the cost of a completed task, not of a token. A failed task still costs its tokens, then the retry. Even so, routing is much cheaper than all-Opus. Bars: cost per solved question.",
        bn: "টোকেনের নয়, শেষ হওয়া কাজের খরচ তুলনা করুন। ব্যর্থ কাজেও টোকেনের খরচ হয়, তারপর আবার চেষ্টার খরচ। তবুও রাউটিং সব-Opus-এর চেয়ে অনেক সস্তা। বার: প্রতি সমাধানের খরচ।",
      },
      changed: [{ kind: "add", text: { en: "Cost per solved bars", bn: "প্রতি সমাধানের বার" } }],
    },
    {
      title: { en: "Break it: easy cases", bn: "ভাঙুন: শুধু সহজ কেস" },
      body: {
        en: "Pricing on easy cases looks too good. Anthropic advises pricing on the 10 % of tasks that are hardest. Example: Haiku fails 40 % of hard ones, so each retry eats the savings.",
        bn: "শুধু সহজ কেসে দাম দেখলে হিসাব বেশি ভালো দেখায়। Anthropic বলে, সবচেয়ে কঠিন 10 % কাজে দাম দেখুন। উদাহরণ: কঠিন কাজে Haiku 40 % ব্যর্থ হয়, তাই প্রতিটা আবার চেষ্টা সাশ্রয় খায়।",
      },
      changed: [{ kind: "change", text: { en: "Hard cases: 40 % fail", bn: "কঠিন কেসে 40 % ব্যর্থ" } }, { kind: "change", text: { en: "Savings shrink", bn: "সাশ্রয় কমে" } }],
    },
  ],
  learn: [
    { text: { en: "What a router does for each request", bn: "রাউটার প্রতিটা রিকুয়েস্টে কী করে" }, step: 1 },
    { text: { en: "Why simple work goes to the cheap model", bn: "সহজ কাজ কেন সস্তা মডেলে যায়" }, step: 2 },
    { text: { en: "How a cascade catches a bad answer", bn: "ক্যাসকেড কীভাবে খারাপ উত্তর ধরে" }, step: 4 },
    { text: { en: "Why to compare cost per solved task", bn: "প্রতি সমাধানের খরচ কেন তুলনা করবেন" }, step: 5 },
    { text: { en: "Why to test on the hardest cases", bn: "সবচেয়ে কঠিন কেসে কেন টেস্ট করবেন" }, step: 6 },
  ],
  recap: {
    en: "A router sends simple questions to Haiku and hard ones to Opus, and a cascade retries failed answers on Opus. Compare cost per solved task, on hard cases too. Token counts and fail rates are examples.",
    bn: "রাউটার সহজ প্রশ্ন Haiku-তে আর কঠিন প্রশ্ন Opus-এ পাঠায়, আর ক্যাসকেড ব্যর্থ উত্তর আবার Opus-এ চালায়। কঠিন কেসসহ প্রতি সমাধানের খরচ তুলনা করুন। টোকেন সংখ্যা ও ব্যর্থতার হার উদাহরণ।",
  },
};
