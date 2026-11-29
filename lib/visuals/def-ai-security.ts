import type { VisualDef } from "./defs.ts";

/** The text of the AI security visual. The number of leaked mails is an example number. */
export const DEF: VisualDef = {
  id: "ai-security",
  title: { en: "Shrink the blast radius", bn: "ক্ষতির পরিধি ছোট করুন" },
  promise: {
    en: "A mail assistant gets hijacked. Close one gate and the private mail stays home.",
    bn: "একটা মেইল অ্যাসিস্ট্যান্ট হাইজ্যাক হয়। একটা গেট বন্ধ করুন, ব্যক্তিগত মেইল বেরোয় না।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "An email assistant", bn: "একটা ইমেইল অ্যাসিস্ট্যান্ট" },
      body: {
        en: "A team builds an email assistant. It reads the inbox of a user and writes a summary.",
        bn: "একটা টিম একটা ইমেইল অ্যাসিস্ট্যান্ট বানায়। সে ইউজারের ইনবক্স পড়ে একটা সারাংশ লেখে।",
      },
      changed: [{ kind: "add", text: { en: "Assistant reads the inbox", bn: "অ্যাসিস্ট্যান্ট ইনবক্স পড়ে" } }],
    },
    {
      title: { en: "A hostile email", bn: "একটা বিপজ্জনক ইমেইল" },
      body: {
        en: "An attacker sends an email with hidden instructions. The model reads it with the rest of the inbox. This is an indirect prompt injection.",
        bn: "একজন আক্রমণকারী লুকানো নির্দেশসহ একটা ইমেইল পাঠায়। মডেল সেটা ইনবক্সের বাকি মেইলের সঙ্গে পড়ে। এটা একটা indirect prompt injection।",
      },
      changed: [{ kind: "add", text: { en: "Hidden instructions arrive", bn: "লুকানো নির্দেশ আসে" } }],
    },
    {
      title: { en: "Too much functionality", bn: "বেশি ফাংশনালিটি" },
      body: {
        en: "The developer picked a mail plugin that can also send mail. A summary needs read access only. The first gate is open.",
        bn: "ডেভেলপার এমন প্লাগইন বেছেছে, যেটা মেইল পাঠাতেও পারে। সারাংশের জন্য শুধু পড়া লাগে। প্রথম গেট খোলা।",
      },
      changed: [{ kind: "add", text: { en: "Gate 1: the plugin can send", bn: "গেট 1: প্লাগইন পাঠাতে পারে" } }],
    },
    {
      title: { en: "Too many permissions", bn: "বেশি পারমিশন" },
      body: {
        en: "The login gives more than reading. Nothing at the mail service says no to a send. The second gate is open.",
        bn: "লগইনে পড়ার চেয়ে বেশি অধিকার আছে। মেইল সার্ভিসে কিছুই পাঠানোকে না বলে না। দ্বিতীয় গেট খোলা।",
      },
      changed: [{ kind: "add", text: { en: "Gate 2: a send scope", bn: "গেট 2: send স্কোপ" } }],
    },
    {
      title: { en: "Too much autonomy", bn: "বেশি স্বাধীনতা" },
      body: {
        en: "No human checks a send. All 3 gates are open, so the model forwards private mail to the attacker. Example number: 1 mail.",
        bn: "কোনো মানুষ পাঠানো দেখে না। তিনটা গেটই খোলা, তাই মডেল ব্যক্তিগত মেইল আক্রমণকারীর কাছে ফরোয়ার্ড করে। উদাহরণ সংখ্যা: 1টা মেইল।",
      },
      changed: [{ kind: "add", text: { en: "Gate 3: no human", bn: "গেট 3: কোনো মানুষ নেই" } }, { kind: "change", text: { en: "Private mail leaks", bn: "ব্যক্তিগত মেইল ফাঁস হয়" } }],
    },
    {
      title: { en: "Close any one gate", bn: "যেকোনো একটা গেট বন্ধ" },
      body: {
        en: "Read-only plugin, read-only OAuth scope, or the user presses Send. Use the switches: any one fix breaks the attack.",
        bn: "শুধু-পড়ার প্লাগইন, read-only OAuth scope, বা ইউজার নিজে Send চাপে। সুইচ দিয়ে দেখুন: যেকোনো একটা ফিক্সই আক্রমণ ভাঙে।",
      },
      changed: [{ kind: "change", text: { en: "One closed gate stops the leak", bn: "একটা বন্ধ গেটেই ফাঁস থামে" } }],
    },
    {
      title: { en: "Checks outside the model", bn: "মডেলের বাইরে চেক" },
      body: {
        en: "The gates sit outside the model. Downstream systems do the authorization, not the LLM. Logs and rate limits only make the damage smaller.",
        bn: "গেটগুলো মডেলের বাইরে বসে। অথরাইজেশন করে downstream সিস্টেম, LLM নয়। লগ আর রেট লিমিট শুধু ক্ষতি ছোট করে।",
      },
      changed: [{ kind: "add", text: { en: "Gates live outside the model", bn: "গেট মডেলের বাইরে থাকে" } }],
    },
  ],
  learn: [
    { text: { en: "What an indirect prompt injection is", bn: "indirect prompt injection কী" }, step: 1 },
    { text: { en: "The 3 causes of excessive agency", bn: "excessive agency-র 3টা কারণ" }, step: 4 },
    { text: { en: "Any one fix breaks the attack", bn: "যেকোনো একটা ফিক্সই আক্রমণ ভাঙে" }, step: 5 },
    { text: { en: "Put the control outside the model", bn: "কন্ট্রোল মডেলের বাইরে রাখুন" }, step: 6 },
  ],
  recap: {
    en: "The leak needs 3 open gates: too much functionality, too many permissions, too much autonomy. Close any one and the attack breaks. Keep the checks outside the model.",
    bn: "ফাঁসের জন্য তিনটা গেট খোলা লাগে: বেশি ফাংশনালিটি, বেশি পারমিশন, বেশি স্বাধীনতা। যেকোনো একটা বন্ধ করলেই আক্রমণ ভাঙে। চেক মডেলের বাইরে রাখুন।",
  },
};
