import type { VisualDef } from "./defs.ts";

/** The text of the models-cost-effort visual. Task sizes, the output share and the effort token growth are example numbers. */
export const DEF: VisualDef = {
  id: "models-cost-effort",
  title: { en: "Pick a model, see the bill", bn: "মডেল বেছে নিন, বিল দেখুন" },
  promise: {
    en: "Slide the task size and compare the cost across four models, then raise the effort.",
    bn: "কাজের আকার স্লাইড করুন, চারটি মডেলের খরচ তুলনা করুন, তারপর এফোর্ট বাড়ান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Four models, one window", bn: "চারটি মডেল, একটি উইন্ডো" },
      body: {
        en: "The page lists four current models: Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5. All four have the same 1M-token context window.",
        bn: "পেজে চারটি বর্তমান মডেল আছে: Fable 5.2, Opus 5.5, Sonnet 5.5 ও Haiku 5.5। চারটিরই 1M-টোকেনের একই কনটেক্সট উইন্ডো।",
      },
      changed: [
        { kind: "add", text: { en: "Four model cubes", bn: "চারটি মডেল কিউব" } },
        { kind: "add", text: { en: "1M-token window, all four", bn: "সবার 1M-টোকেন উইন্ডো" } },
      ],
    },
    {
      title: { en: "Price per MTok", bn: "প্রতি MTok-এর দাম" },
      body: {
        en: "Each model has a price for every million tokens (MTok), for input and for output. Fable is $8 / $40, Opus $4 / $20, Sonnet $2 / $10, Haiku from $0.10 / $0.50.",
        bn: "প্রতিটি মডেলের প্রতি মিলিয়ন টোকেনে (MTok) ইনপুট ও আউটপুটের দাম আছে। Fable $8 / $40, Opus $4 / $20, Sonnet $2 / $10, Haiku $0.10 / $0.50 থেকে।",
      },
      changed: [{ kind: "add", text: { en: "A price pill on each model", bn: "প্রতিটি মডেলে দামের পিল" } }],
    },
    {
      title: { en: "Same task, four bills", bn: "একই কাজ, চার বিল" },
      body: {
        en: "Give every model the same task. Cost is input tokens × input price plus output tokens × output price. Move the slider to resize the task. Sizes and the 10% output share are example numbers.",
        bn: "সব মডেলকে একই কাজ দিন। খরচ = ইনপুট টোকেন × ইনপুট দাম + আউটপুট টোকেন × আউটপুট দাম। স্লাইডারে কাজের আকার বদলান। আকার ও 10% আউটপুট নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "A cost bar under each model", bn: "প্রতিটি মডেলের নিচে খরচের বার" } },
        { kind: "add", text: { en: "Task size slider", bn: "কাজের আকারের স্লাইডার" } },
      ],
    },
    {
      title: { en: "Price sets the ratio", bn: "দামই অনুপাত ঠিক করে" },
      body: {
        en: "At any size, Fable costs 4 times Sonnet and Opus 2 times, because their prices keep that ratio. Haiku is cheaper, but its price rises when the prompt is over 100,000 tokens.",
        bn: "যেকোনো আকারে Fable-এর খরচ Sonnet-এর 4 গুণ আর Opus-এর 2 গুণ, কারণ দামের অনুপাত একই থাকে। Haiku সস্তা, তবে প্রম্পট 100,000 টোকেনের বেশি হলে এর দাম বাড়ে।",
      },
      changed: [{ kind: "change", text: { en: "Ratio to Sonnet under each bar", bn: "প্রতিটি বারের নিচে Sonnet-এর অনুপাত" } }],
    },
    {
      title: { en: "Match model to job", bn: "কাজ অনুযায়ী মডেল" },
      body: {
        en: "The model guide starts most workloads with Opus 5.5. Sonnet fits daily coding, Haiku fits routing and high volume, and Fable fits the hardest work. Test the pick on your own tasks.",
        bn: "মডেল গাইড বেশিরভাগ কাজ Opus 5.5 দিয়ে শুরু করতে বলে। Sonnet দৈনিক কোডিংয়ের, Haiku রাউটিং ও বেশি পরিমাণের, Fable সবচেয়ে কঠিন কাজের। নিজের কাজে যাচাই করুন।",
      },
      changed: [{ kind: "add", text: { en: "A job label under each model", bn: "প্রতিটি মডেলের নিচে কাজের নাম" } }],
    },
    {
      title: { en: "Effort adds thinking", bn: "এফোর্ট চিন্তা বাড়ায়" },
      body: {
        en: "Each session has an effort level: low, medium, high, xhigh or max. Medium is the default on these models. Higher effort means more thinking tokens. The extra amounts here are example numbers.",
        bn: "প্রতিটি সেশনে একটি এফোর্ট লেভেল আছে: low, medium, high, xhigh বা max। এই মডেলগুলোতে ডিফল্ট medium। বেশি এফোর্ট মানে বেশি চিন্তার টোকেন। এখানকার বাড়তি অংশ নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Effort pill: high", bn: "এফোর্ট পিল: high" } },
        { kind: "change", text: { en: "Extra part on each bar", bn: "প্রতিটি বারে বাড়তি অংশ" } },
      ],
    },
    {
      title: { en: "Max can overthink", bn: "Max বেশি ভাবতে পারে" },
      body: {
        en: "The docs say max may show diminishing returns and is prone to overthinking, so test it before wide use. The model guide says tuning effort is often a better lever than switching models.",
        bn: "ডক বলে max-এ লাভ কমে যেতে পারে এবং বেশি ভাবার প্রবণতা আছে, তাই ব্যাপক ব্যবহারের আগে পরীক্ষা করুন। গাইড বলে মডেল বদলানোর চেয়ে এফোর্ট ঠিক করা প্রায়ই ভালো।",
      },
      changed: [
        { kind: "change", text: { en: "Effort: max", bn: "এফোর্ট: max" } },
        { kind: "add", text: { en: "Test-first warning", bn: "আগে পরীক্ষার সতর্কতা" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What each model costs per MTok", bn: "প্রতিটি মডেলের প্রতি MTok-এর দাম" }, step: 1 },
    { text: { en: "How task size sets the bill", bn: "কাজের আকার কীভাবে বিল ঠিক করে" }, step: 2 },
    { text: { en: "Why a model choice scales every bill", bn: "মডেল বাছাই কেন প্রতিটি বিল বদলে দেয়" }, step: 3 },
    { text: { en: "Which model fits which job", bn: "কোন মডেল কোন কাজের জন্য" }, step: 4 },
    { text: { en: "What high and max effort do", bn: "high ও max এফোর্ট কী করে" }, step: 6 },
  ],
  recap: {
    en: "Cost is input tokens × input price plus output tokens × output price. Fable, Opus and Sonnet keep a 4 : 2 : 1 ratio at any size. Higher effort adds thinking tokens. Task sizes and effort amounts are examples.",
    bn: "খরচ = ইনপুট টোকেন × ইনপুট দাম + আউটপুট টোকেন × আউটপুট দাম। Fable, Opus ও Sonnet যেকোনো আকারে 4 : 2 : 1 অনুপাত রাখে। বেশি এফোর্টে চিন্তার টোকেন বাড়ে। আকার ও এফোর্টের পরিমাণ নমুনা।",
  },
};
