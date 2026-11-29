import type { VisualDef } from "./defs.ts";

/** The text of the next-token visual. The token words, the odds and the 80% pass line are example numbers. */
export const DEF: VisualDef = {
  id: "ai-ml-next-token",
  title: { en: "Why the same prompt gives different answers", bn: "একই prompt কেন ভিন্ন উত্তর দেয়" },
  promise: {
    en: "Slide the temperature and watch the next-token odds flatten, so repeats vary and a test needs a score, not a boolean.",
    bn: "temperature স্লাইড করুন আর দেখুন পরের টোকেনের সম্ভাবনা সমান হয়ে যায়, তাই উত্তর বদলায় আর টেস্টে দরকার স্কোর, বুলিয়ান নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Training adjusts parameters", bn: "Training প্যারামিটার বদলায়" },
      body: {
        en: "A model has a huge number of parameters, random at first. Training computes how wrong the output was, nudges each parameter to be less wrong, and repeats.",
        bn: "Model-এর অসংখ্য প্যারামিটার প্রথমে এলোমেলো থাকে। Training হিসাব করে কতটা ভুল হলো, প্রতিটা প্যারামিটারকে একটু সরায়, আর আবার করে।",
      },
      changed: [{ kind: "add", text: { en: "Examples train the model", bn: "উদাহরণ model-কে শেখায়" } }],
    },
    {
      title: { en: "Inference gives token odds", bn: "Inference দেয় টোকেনের সম্ভাবনা" },
      body: {
        en: "Inference is the run after training. The prompt becomes tokens, and the model produces a probability for each possible next token. Token words and odds here are example numbers.",
        bn: "Inference হলো training-এর পরের run। prompt টোকেন হয়, আর model পরের প্রতিটা সম্ভাব্য টোকেনের সম্ভাবনা দেয়। এখানের টোকেন ও সম্ভাবনা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Odds for four next tokens", bn: "চারটা পরের টোকেনের সম্ভাবনা" } }],
    },
    {
      title: { en: "Sampler picks one token", bn: "Sampler একটা টোকেন বাছে" },
      body: {
        en: "The model does not store one answer. The service picks one token from the odds. That pick is where the same prompt can split into different answers.",
        bn: "Model একটা উত্তর জমা রাখে না। service সম্ভাবনা থেকে একটা টোকেন বেছে নেয়। এখানেই একই prompt ভিন্ন উত্তরে ভাগ হতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Sampler picks run 1", bn: "Sampler রান 1 বাছে" } }],
    },
    {
      title: { en: "Low temperature: repeatable", bn: "কম temperature: একই উত্তর" },
      body: {
        en: "Run the same prompt five times. Drag the slider to 0.2: the top token takes nearly all the odds, so every run repeats. Dull, but repeatable. Example numbers.",
        bn: "একই prompt পাঁচবার চালান। স্লাইডার 0.2-এ টানুন: সেরা টোকেন প্রায় সব সম্ভাবনা নেয়, তাই প্রতি run এক। নিরামিষ, কিন্তু একই। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Five runs of one prompt", bn: "এক prompt-এর পাঁচটা run" } }],
    },
    {
      title: { en: "High temperature: varied", bn: "বেশি temperature: নানা উত্তর" },
      body: {
        en: "Drag the slider to 1.5. The odds flatten, so the sampler picks more widely: answers vary and are more likely wrong. Some newer models do not accept this setting.",
        bn: "স্লাইডার 1.5-এ টানুন। সম্ভাবনা সমান হয়, তাই sampler আরও বিস্তৃতভাবে বাছে: উত্তর নানা হয় আর ভুলের সম্ভাবনা বাড়ে। কিছু নতুন model এই setting নেয় না।",
      },
      changed: [{ kind: "change", text: { en: "Flat odds, varied answers", bn: "সমান সম্ভাবনা, নানা উত্তর" } }],
    },
    {
      title: { en: "Score a property", bn: "একটা প্রপার্টি স্কোর করুন" },
      body: {
        en: "A model test checks a property, not an exact string. Here the example property is: the answer does not name the wrong city. Each run passes or fails it.",
        bn: "Model-এর টেস্ট নির্দিষ্ট বাক্য নয়, একটা গুণ (property) দেখে। এখানে উদাহরণ গুণ: উত্তরে ভুল শহরের নাম নেই। প্রতি run পাস বা ফেইল।",
      },
      changed: [{ kind: "add", text: { en: "Each run marked pass or fail", bn: "প্রতি run পাস বা ফেইল" } }, { kind: "add", text: { en: "Property score: passes / runs", bn: "স্কোর: পাস / run" } }],
    },
    {
      title: { en: "Score, not pass/fail", bn: "স্কোর, পাস/ফেইল নয়" },
      body: {
        en: "The result is a score over many runs, with a spread. Fix the dataset, the metric and the pass line before you look. Here the example pass line is 80%.",
        bn: "ফলাফল অনেক run-এর ওপর একটা স্কোর, যার ছড়ানো আছে। দেখার আগেই dataset, মাপ আর পাস লাইন ঠিক করুন। এখানে উদাহরণ পাস লাইন 80%।",
      },
      changed: [{ kind: "add", text: { en: "Pass line fixed first: 80%", bn: "আগে ঠিক করা পাস লাইন: 80%" } }],
    },
  ],
  recap: {
    en: "A model gives odds for the next token and the service samples one, so the same prompt can give different answers. Temperature changes how flat the odds are. A model test scores a property over many runs against a pass line fixed first.",
    bn: "Model পরের টোকেনের সম্ভাবনা দেয় আর service একটা বাছে, তাই একই prompt ভিন্ন উত্তর দিতে পারে। temperature ঠিক করে সম্ভাবনা কতটা সমান। Model-এর টেস্ট আগে ঠিক করা পাস লাইনের বিপরীতে অনেক run-এ একটা গুণ স্কোর করে।",
  },
  learn: [
    { text: { en: "Training adjusts parameters step by step", bn: "Training ধাপে ধাপে প্যারামিটার বদলায়" }, step: 0 },
    { text: { en: "A model outputs odds for the next token", bn: "Model পরের টোকেনের সম্ভাবনা দেয়" }, step: 1 },
    { text: { en: "Temperature flattens the odds, so repeats vary", bn: "temperature সম্ভাবনা সমান করে, তাই উত্তর বদলায়" }, step: 4 },
    { text: { en: "A test scores a property over many runs", bn: "টেস্ট অনেক run-এ একটা গুণ স্কোর করে" }, step: 5 },
    { text: { en: "Fix the pass line before looking at the score", bn: "স্কোর দেখার আগে পাস লাইন ঠিক করুন" }, step: 6 },
  ],
};
