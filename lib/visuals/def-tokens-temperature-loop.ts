import type { VisualDef } from "./defs.ts";

/** The text of the tokens and temperature visual. The token split, the five candidates and all the numbers are example numbers. */
export const DEF: VisualDef = {
  id: "tokens-temperature-loop",
  title: { en: "Pick the next token, one at a time", bn: "পরের টোকেন বাছাই, একটা একটা করে" },
  promise: {
    en: "Slide the temperature and watch the probability bars flatten and change which token wins.",
    bn: "তাপমাত্রা (temperature) স্লাইড করুন আর দেখুন সম্ভাবনার বার সমান হয়ে কোন টোকেন জেতে তা বদলে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Text becomes tokens", bn: "লেখা হয় টোকেন" },
      body: {
        en: "The model does not read text. The prompt is split into tokens: not words and not letters. Here it is 8 tokens (example split).",
        bn: "মডেল লেখা পড়ে না। প্রম্পট টোকেনে ভাগ হয়: শব্দ নয়, অক্ষরও নয়। এখানে 8টা টোকেন (উদাহরণ ভাগ)।",
      },
      changed: [{ kind: "add", text: { en: "8 token pills (example split)", bn: "8টা টোকেন পিল (উদাহরণ)" } }],
    },
    {
      title: { en: "Score every token", bn: "প্রতিটা টোকেনের স্কোর" },
      body: {
        en: "The model gives a probability to every possible next token. The bars show five of them (example numbers).",
        bn: "মডেল প্রতিটা সম্ভাব্য পরের টোকেনকে একটা সম্ভাবনা দেয়। বারগুলোতে পাঁচটা দেখানো হয়েছে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "5 bars: next-token probabilities", bn: "5টা বার: টোকেনের সম্ভাবনা" } }],
    },
    {
      title: { en: "Temperature 0: top wins", bn: "তাপমাত্রা 0: সেরা জেতে" },
      body: {
        en: "At temperature 0 the service takes the highest-probability token. This is close to argmax. The top bar wins.",
        bn: "temperature 0 হলে সার্ভিস সবচেয়ে সম্ভাব্য টোকেনটা নেয়। এটা argmax-এর কাছাকাছি। সবচেয়ে বড় বার জেতে।",
      },
      changed: [{ kind: "change", text: { en: "Top bar: 100%, others 0%", bn: "সেরা বার 100%, বাকি 0%" } }],
    },
    {
      title: { en: "Raise the temperature", bn: "তাপমাত্রা বাড়ান" },
      body: {
        en: "Above 0 the probabilities are flattened before the draw. Use the slider: the top bar shrinks and the lower bars grow (example formula).",
        bn: "0-এর বেশি হলে বাছাইয়ের আগে সম্ভাবনাগুলো সমান করা হয়। স্লাইডার টানুন: বড় বার ছোট হয়, নিচের বার বড় হয় (উদাহরণ সূত্র)।",
      },
      changed: [{ kind: "add", text: { en: "Slider: temperature 0 to 1.5", bn: "স্লাইডার: temperature 0 থেকে 1.5" } }, { kind: "change", text: { en: "Bars flatten as it rises", bn: "বাড়লে বারগুলো সমান হয়" } }],
    },
    {
      title: { en: "The sampler draws", bn: "স্যাম্পলার টোকেন টানে" },
      body: {
        en: "The service draws one token from the bars. Here one fixed draw, 0.70, is used (example number). At a higher temperature a lower token can win.",
        bn: "সার্ভিস বারগুলো থেকে একটা টোকেন টানে। এখানে একটা নির্দিষ্ট টান, 0.70, ব্যবহার হয় (উদাহরণ)। বেশি temperature-এ নিচের টোকেনও জিততে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Draw 0.70 picks the winner", bn: "টান 0.70 বিজয়ী বাছে" } }],
    },
    {
      title: { en: "Token joins the text", bn: "টোকেন লেখায় যোগ হয়" },
      body: {
        en: "The chosen token joins the text and the loop runs again: encode, predict, sample, repeat. The answer is built one token at a time.",
        bn: "বাছা টোকেন লেখায় যোগ হয় আর লুপ আবার চলে: encode, predict, sample, repeat। উত্তর একটা একটা টোকেনে তৈরি হয়।",
      },
      changed: [{ kind: "add", text: { en: "Loop arrow back to the text", bn: "লেখায় ফেরার লুপ তীর" } }, { kind: "change", text: { en: "Output tokens: 1", bn: "আউটপুট টোকেন: 1" } }],
    },
    {
      title: { en: "max_tokens cuts it off", bn: "max_tokens কেটে দেয়" },
      body: {
        en: "When the answer reaches max_tokens (6 here, example), generation stops. The answer is cut off, and stop_reason is max_tokens.",
        bn: "উত্তর max_tokens-এ (এখানে 6, উদাহরণ) পৌঁছালে তৈরি থামে। উত্তর কেটে যায়, আর stop_reason হয় max_tokens।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: max_tokens", bn: "থামার কারণ: max_tokens" } }, { kind: "change", text: { en: "Answer cut off at 6 tokens", bn: "উত্তর 6 টোকেনে কাটা" } }],
    },
  ],
  learn: [
    { text: { en: "A token is not a word", bn: "টোকেন মানে শব্দ নয়" }, step: 0 },
    { text: { en: "What temperature 0 does", bn: "temperature 0 কী করে" }, step: 2 },
    { text: { en: "How higher temperature flattens the bars", bn: "বেশি temperature কীভাবে বার সমান করে" }, step: 3 },
    { text: { en: "Why the answer is built token by token", bn: "উত্তর কেন টোকেন ধরে ধরে তৈরি হয়" }, step: 5 },
    { text: { en: "Why a test checks stop_reason", bn: "টেস্ট কেন stop_reason দেখে" }, step: 6 },
  ],
  recap: {
    en: "The model scores tokens, the temperature rule flattens the scores, and the service draws one token and repeats. max_tokens can cut the answer off, so check stop_reason. The numbers are examples.",
    bn: "মডেল টোকেনের স্কোর দেয়, temperature সেগুলো সমান করে, আর সার্ভিস একটা টোকেন টেনে আবার চালায়। max_tokens উত্তর কেটে দিতে পারে, তাই stop_reason দেখুন। সংখ্যাগুলো উদাহরণ।",
  },
};
