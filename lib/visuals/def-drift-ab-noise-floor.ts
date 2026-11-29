import type { VisualDef } from "./defs.ts";

/** The text of the drift A/B noise-floor visual. The scores, rates and traffic sizes are example numbers. */
export const DEF: VisualDef = {
  id: "drift-ab-noise-floor",
  title: { en: "Is the gap real or noise?", bn: "গ্যাপটা আসল নাকি নয়েজ?" },
  promise: {
    en: "Grow the traffic and watch the noise floor shrink until a score gap is believable.",
    bn: "ট্রাফিক বাড়ান আর দেখুন নয়েজ ফ্লোর কমে আসে, যতক্ষণ না স্কোরের গ্যাপ বিশ্বাসযোগ্য হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Hash the user id", bn: "ইউজার id হ্যাশ করুন" },
      body: {
        en: "The router hashes the user id into one of 100 buckets. The hash is on the user, not on the request, so each user always sees the same model.",
        bn: "রাউটার ইউজার id হ্যাশ করে ১০০টা বাকেটের একটায় ফেলে। হ্যাশ ইউজারের ওপর, অনুরোধের ওপর নয়, তাই প্রতিটা ইউজার সবসময় একই model দেখে।",
      },
      changed: [
        { kind: "add", text: { en: "Router: hash of the user id", bn: "রাউটার: ইউজার id-র হ্যাশ" } },
        { kind: "add", text: { en: "Each user sticks to one arm", bn: "ইউজার একই arm-এ থাকে" } },
      ],
    },
    {
      title: { en: "Set the share", bn: "ভাগ ঠিক করুন" },
      body: {
        en: "TRAFFIC_PERCENT is 40. A bucket below 40 goes to the candidate, so 40 buckets go to the candidate and 60 stay with the control.",
        bn: "TRAFFIC_PERCENT হলো 40। 40-এর নিচের বাকেট যায় candidate-এ, তাই 40টা বাকেট candidate পায় আর 60টা control-এ থাকে।",
      },
      changed: [{ kind: "add", text: { en: "40 buckets candidate, 60 control", bn: "40টা candidate, 60টা control" } }],
    },
    {
      title: { en: "Two scores, one gap", bn: "দুই স্কোর, একটা গ্যাপ" },
      body: {
        en: "Both arms are scored. Example numbers: control 0.70, candidate 0.72. The candidate looks better by 0.02. Is that a real difference?",
        bn: "দুটো arm-ই স্কোর করা হয়। উদাহরণের সংখ্যা: control 0.70, candidate 0.72। candidate 0.02 এগিয়ে। এটা কি আসল পার্থক্য?",
      },
      changed: [{ kind: "add", text: { en: "Gap +0.02 (example numbers)", bn: "গ্যাপ +0.02 (উদাহরণের সংখ্যা)" } }],
    },
    {
      title: { en: "Measure the noise floor", bn: "নয়েজ ফ্লোর মাপুন" },
      body: {
        en: "Run the control model several times on the same inputs. Its own score moves. That movement is the noise floor, and a real difference has to beat it. The size is an example.",
        bn: "একই input-এ control model কয়েকবার চালান। তার নিজের স্কোর নড়ে। এই নড়াটাই নয়েজ ফ্লোর, আর আসল পার্থক্যকে তা হারাতে হয়। মাপটা উদাহরণ।",
      },
      changed: [
        { kind: "add", text: { en: "Five control re-runs", bn: "control-এর পাঁচটা পুনরায় চালানো" } },
        { kind: "add", text: { en: "The noise floor band", bn: "নয়েজ ফ্লোরের ব্যান্ড" } },
      ],
    },
    {
      title: { en: "Small traffic, big noise", bn: "কম ট্রাফিক, বেশি নয়েজ" },
      body: {
        en: "With 20 requests per arm the noise floor is 0.0447, bigger than the 0.02 gap. A difference smaller than the noise floor is not a difference. Example numbers.",
        bn: "প্রতি arm-এ 20টা অনুরোধে নয়েজ ফ্লোর 0.0447, 0.02 গ্যাপের চেয়ে বড়। নয়েজ ফ্লোরের চেয়ে ছোট পার্থক্য পার্থক্য নয়। উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "The gap sits inside the noise", bn: "গ্যাপ নয়েজের ভেতরে" } }],
    },
    {
      title: { en: "More traffic, less noise", bn: "বেশি ট্রাফিক, কম নয়েজ" },
      body: {
        en: "Use the slider. With 1,600 requests per arm the noise floor falls to 0.005. The same 0.02 gap now beats it. In this example model, noise shrinks as traffic grows.",
        bn: "স্লাইডার (slider) টানুন। প্রতি arm-এ 1,600টা অনুরোধে নয়েজ ফ্লোর নেমে 0.005। একই 0.02 গ্যাপ এখন তা হারায়। এই উদাহরণে ট্রাফিক বাড়লে নয়েজ কমে।",
      },
      changed: [
        { kind: "change", text: { en: "Noise floor 0.0447 to 0.005", bn: "নয়েজ ফ্লোর 0.0447 থেকে 0.005" } },
        { kind: "change", text: { en: "The same gap is now real", bn: "একই গ্যাপ এখন আসল" } },
      ],
    },
    {
      title: { en: "Check the guardrail", bn: "গার্ডরেইল দেখুন" },
      body: {
        en: "The candidate scores 0.02 higher on relevance but refuses three times as many requests. Example rates: 6% against 2%. That is not a win. The average score hides it.",
        bn: "candidate relevance-এ 0.02 বেশি পায় কিন্তু তিনগুণ বেশি অনুরোধ প্রত্যাখ্যান করে। উদাহরণের হার: 6% বনাম 2%। এটা জয় নয়। গড় স্কোর এটা ঢেকে দেয়।",
      },
      changed: [
        { kind: "add", text: { en: "Guardrail: refusals 3 times higher", bn: "গার্ডরেইল: প্রত্যাখ্যান তিনগুণ" } },
        { kind: "change", text: { en: "A real gap, but not a win", bn: "আসল গ্যাপ, কিন্তু জয় নয়" } },
      ],
    },
    {
      title: { en: "Look per category", bn: "ধরন অনুযায়ী দেখুন" },
      body: {
        en: "Split the score by category. Example: category A, 80% of traffic, gains 0.04. Category B, 20%, loses 0.06. The average still says +0.02. That is a decision, not an average.",
        bn: "স্কোর ধরন অনুযায়ী ভাগ করুন। উদাহরণ: ধরন A, ৮০% ট্রাফিক, 0.04 বাড়ে। ধরন B, ২০%, 0.06 কমে। গড় তবু +0.02 বলে। এটা একটা সিদ্ধান্ত, গড় নয়।",
      },
      changed: [{ kind: "add", text: { en: "Category B loses 0.06", bn: "ধরন B কমে 0.06" } }],
    },
  ],
  learn: [
    { text: { en: "Why the router hashes the user id", bn: "রাউটার কেন ইউজার id হ্যাশ করে" }, step: 0 },
    { text: { en: "What the noise floor is", bn: "নয়েজ ফ্লোর কী" }, step: 3 },
    { text: { en: "When a gap beats the noise", bn: "কখন গ্যাপ নয়েজকে হারায়" }, step: 5 },
    { text: { en: "Why to check the guardrail and each category", bn: "গার্ডরেইল আর প্রতিটা ধরন কেন দেখতে হয়" }, step: 6 },
  ],
  recap: {
    en: "The same 0.02 gap is noise at low traffic and real at high traffic. Even then, check the refusal rate and each category. The numbers are examples, not measured.",
    bn: "একই 0.02 গ্যাপ কম ট্রাফিকে নয়েজ, বেশি ট্রাফিকে আসল। তখনও প্রত্যাখ্যানের হার আর প্রতিটা ধরন দেখুন। সংখ্যাগুলো উদাহরণ, মাপা নয়।",
  },
};
