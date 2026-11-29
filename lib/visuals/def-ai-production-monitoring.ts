import type { VisualDef } from "./defs.ts";

/** The text of the production-monitoring visual. The cost and the token base are example numbers. */
export const DEF: VisualDef = {
  id: "ai-production-monitoring",
  title: { en: "The dashboard says healthy", bn: "ড্যাশবোর্ড বলছে সব ঠিক" },
  promise: {
    en: "Service lights stay green while token use and thumbs-down climb. Switch to the AI view to find the drift.",
    bn: "সার্ভিসের বাতি সবুজ থাকে, অথচ টোকেন ব্যবহার আর thumbs-down বাড়ে। AI ভিউতে গিয়ে drift খুঁজে নিন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Four golden signals", bn: "চারটা golden signal" },
      body: {
        en: "A bank runs a support chatbot. The service view shows latency p95 2.1 s and error rate 0.3 %. Traffic and saturation look fine too. A classic dashboard says healthy.",
        bn: "একটা ব্যাংক সাপোর্ট চ্যাটবট চালায়। সার্ভিস ভিউতে latency p95 2.1 s আর এরর রেট 0.3 %। traffic আর saturation-ও ঠিক দেখায়। সাধারণ ড্যাশবোর্ড বলে সুস্থ।",
      },
      changed: [{ kind: "add", text: { en: "Service view: 4 of 4 green", bn: "সার্ভিস ভিউ: ৪টার সব সবুজ" } }],
    },
    {
      title: { en: "Add token use", bn: "টোকেন ব্যবহার যোগ করুন" },
      body: {
        en: "The AI layer is new. Add output tokens by day, grouped as the Usage API does it. Monday is the baseline. The cost uses example numbers: 1000 k tokens a day, $10 per million.",
        bn: "AI স্তর নতুন। Usage API-র মতো দিন অনুযায়ী আউটপুট টোকেন যোগ করুন। সোমবার baseline। খরচে উদাহরণ সংখ্যা: দিনে 1000 k টোকেন, প্রতি মিলিয়নে $10।",
      },
      changed: [{ kind: "add", text: { en: "Output tokens by day", bn: "দিন অনুযায়ী আউটপুট টোকেন" } }, { kind: "add", text: { en: "Cost a day (example)", bn: "দৈনিক খরচ (উদাহরণ)" } }],
    },
    {
      title: { en: "Launch day: jump", bn: "লঞ্চের দিন: লাফ" },
      body: {
        en: "A new card product launched on Tuesday. Output tokens are +40 % since then. The service view did not move: every light is still green.",
        bn: "মঙ্গলবার একটা নতুন কার্ড প্রোডাক্ট চালু হয়। তখন থেকে আউটপুট টোকেন 40 % বেশি। সার্ভিস ভিউ নড়েনি: সব বাতি এখনও সবুজ।",
      },
      changed: [{ kind: "change", text: { en: "Output tokens +40 %", bn: "আউটপুট টোকেন +40 %" } }, { kind: "change", text: { en: "Cost a day: $10 to $14", bn: "দৈনিক খরচ: $10 থেকে $14" } }],
    },
    {
      title: { en: "Thumbs-down on cards", bn: "কার্ডে thumbs-down" },
      body: {
        en: "Users rate the answers. Thumbs-down on “card” questions is 3 times higher. This is a quality signal. The service view has no place for it.",
        bn: "ইউজাররা উত্তরে রেটিং দেন। “card” প্রশ্নে thumbs-down 3 গুণ। এটা মানের সিগন্যাল। সার্ভিস ভিউতে এর জায়গা নেই।",
      },
      changed: [{ kind: "add", text: { en: "Thumbs-down 3x on cards", bn: "কার্ডে thumbs-down 3x" } }],
    },
    {
      title: { en: "Drift from baseline", bn: "baseline থেকে drift" },
      body: {
        en: "Users now ask about a product the knowledge base does not cover, and the bot gives long, vague answers. Compared with the baseline, the questions of today differ. That is drift.",
        bn: "ইউজাররা এখন এমন প্রোডাক্ট নিয়ে প্রশ্ন করেন, যা নলেজ বেসে নেই, আর বট লম্বা, অস্পষ্ট উত্তর দেয়। baseline-এর তুলনায় আজকের প্রশ্ন আলাদা। এটাই drift।",
      },
      changed: [{ kind: "add", text: { en: "Baseline line, drift found", bn: "baseline রেখা, drift ধরা পড়ল" } }],
    },
    {
      title: { en: "Add docs and evals", bn: "ডক আর eval যোগ করুন" },
      body: {
        en: "The team adds the new product documents and adds 30 card questions to the eval set. It also writes a blameless postmortem, because users saw worse answers.",
        bn: "টিম নতুন প্রোডাক্টের ডকুমেন্ট যোগ করে আর eval-সেটে কার্ড নিয়ে 30টা প্রশ্ন যোগ করে। কারণ ইউজাররা খারাপ উত্তর দেখেছেন, তাই blameless postmortem-ও লেখে।",
      },
      changed: [{ kind: "add", text: { en: "Product docs, +30 eval cases", bn: "প্রোডাক্ট ডক, +30 eval কেস" } }],
    },
    {
      title: { en: "Alert on errors only", bn: "শুধু এররে অ্যালার্ট" },
      body: {
        en: "Break it: page only on service signals. A 200 response with wrong content is still an error, so nobody is paged. Add a quality signal, such as user ratings. Try both views.",
        bn: "ভেঙে দেখুন: শুধু সার্ভিস সিগন্যালে পেজ। ভুল কনটেন্টসহ 200 রেসপন্সও একটা এরর, তাই কাউকে ডাকা হয় না। ইউজারের রেটিংয়ের মতো মানের সিগন্যাল যোগ করুন। দুই ভিউ-ই দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "Service view: no alert fires", bn: "সার্ভিস ভিউ: অ্যালার্ট আসে না" } }, { kind: "change", text: { en: "AI view: quality alert fires", bn: "AI ভিউ: মানের অ্যালার্ট আসে" } }],
    },
  ],
  learn: [
    { text: { en: "The 4 golden signals can all be green", bn: "4টা golden signal-ই সবুজ থাকতে পারে" }, step: 0 },
    { text: { en: "What token use and cost show", bn: "টোকেন ব্যবহার আর খরচ কী দেখায়" }, step: 2 },
    { text: { en: "Why a quality signal is needed", bn: "মানের সিগন্যাল কেন লাগে" }, step: 3 },
    { text: { en: "What drift against a baseline is", bn: "baseline-এর তুলনায় drift কী" }, step: 4 },
  ],
  recap: {
    en: "The same day, the service view is all green and the AI view is red. Watch both layers. The token base and the price are example numbers.",
    bn: "একই দিনে সার্ভিস ভিউ পুরো সবুজ, আর AI ভিউ লাল। দুই স্তরই দেখুন। টোকেনের ভিত্তি আর দাম উদাহরণ সংখ্যা।",
  },
};
