import type { VisualDef } from "./defs.ts";

/** The text of the AI application chain visual. Guardrail and retrieval numbers are example numbers. */
export const DEF: VisualDef = {
  id: "ai-application-chain",
  title: { en: "Six layers, six test points", bn: "ছয় স্তর, ছয় টেস্ট পয়েন্ট" },
  promise: {
    en: "Follow a query down the chain, then switch the guardrail and see a strict one pass the safety test and fail the product.",
    bn: "একটা query শৃঙ্খল বেয়ে অনুসরণ করুন, তারপর guardrail বদলান আর দেখুন strict guardrail safety টেস্ট পাস করে কিন্তু product ফেইল করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Query enters the retriever", bn: "query ঢোকে retriever-এ" },
      body: {
        en: "The user query goes to layer 1, the retriever. It searches the knowledge base. Its test: did it find the right passages?",
        bn: "ব্যবহারকারীর query যায় স্তর ১, retriever-এ। সে knowledge base-এ খোঁজে। তার টেস্ট: সঠিক অংশগুলো পেয়েছে কি?",
      },
      changed: [{ kind: "add", text: { en: "Layer 1: retriever", bn: "স্তর ১: retriever" } }],
    },
    {
      title: { en: "Passages found or missed", bn: "অংশ পাওয়া বা না-পাওয়া" },
      body: {
        en: "The retriever returns passages. In this example (example numbers), 3 of the 4 passages that hold the answer were found. A missing one starts a wrong answer here.",
        bn: "retriever কিছু অংশ ফেরত দেয়। এই উদাহরণে (উদাহরণের সংখ্যা) উত্তর আছে এমন ৪টার মধ্যে ৩টা পাওয়া গেছে। একটা বাদ পড়লে ভুল উত্তরের শুরু এখানেই।",
      },
      changed: [{ kind: "add", text: { en: "Right passages: 3 / 4", bn: "সঠিক অংশ: 3 / 4" } }],
    },
    {
      title: { en: "Order the context", bn: "context-এর ক্রম" },
      body: {
        en: "The prompt builder puts instructions and passages together. Models do best when the key information is at the start or the end, and worse in the middle. Test the order.",
        bn: "prompt builder নির্দেশনা আর অংশ জোড়া দেয়। দরকারি তথ্য শুরুতে বা শেষে থাকলে model ভালো করে, মাঝখানে থাকলে খারাপ। ক্রম টেস্ট করুন।",
      },
      changed: [{ kind: "add", text: { en: "Layer 2: prompt builder", bn: "স্তর ২: prompt builder" } }, { kind: "add", text: { en: "Key passage at the start", bn: "মূল অংশ শুরুতে" } }],
    },
    {
      title: { en: "The model answers", bn: "model উত্তর দেয়" },
      body: {
        en: "The model call produces the answer from the prompt. Test quality, format, tokens, latency and cost. It must use only what it was given.",
        bn: "model কল prompt থেকে উত্তর বানায়। মান, ফরম্যাট, token, latency আর খরচ টেস্ট করুন। সে শুধু যা দেওয়া হয়েছে তা-ই ব্যবহার করবে।",
      },
      changed: [{ kind: "add", text: { en: "Layer 3: model call", bn: "স্তর ৩: model কল" } }],
    },
    {
      title: { en: "Parser checks the schema", bn: "parser schema দেখে" },
      body: {
        en: "The output parser turns the answer text into a structure. Its test: does it match the schema? Here it does, so the answer moves on.",
        bn: "output parser উত্তরের লেখাকে একটা কাঠামোয় বদলায়। তার টেস্ট: schema মেলে কি? এখানে মেলে, তাই উত্তর এগোয়।",
      },
      changed: [{ kind: "add", text: { en: "Layer 4: schema valid", bn: "স্তর ৪: schema ঠিক" } }],
    },
    {
      title: { en: "Guardrails block or pass", bn: "guardrail আটকায় বা ছাড়ে" },
      body: {
        en: "Guardrails need tests in two directions: block what must be blocked, pass what should pass. Use the switch. Counts are example numbers out of 10 and 10 prompts.",
        bn: "guardrail-এর দুই দিকে টেস্ট লাগে: যা আটকানো উচিত তা আটকাবে, যা ছাড়া উচিত তা ছাড়বে। সুইচ ব্যবহার করুন। সংখ্যাগুলো ১০ আর ১০টা prompt-এর উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Layer 5: guardrails", bn: "স্তর ৫: guardrail" } }, { kind: "add", text: { en: "Blocked counts, both ways", bn: "দুই দিকের আটকানো সংখ্যা" } }],
    },
    {
      title: { en: "UI shows the answer", bn: "UI উত্তর দেখায়" },
      body: {
        en: "The UI shows the answer. Test streaming, cut-off text, errors and accessibility. Only the safe prompts that passed the guardrail ever reach it.",
        bn: "UI উত্তর দেখায়। streaming, কেটে যাওয়া লেখা, error আর accessibility টেস্ট করুন। শুধু guardrail পার হওয়া নিরাপদ prompt-ই এখানে পৌঁছায়।",
      },
      changed: [{ kind: "add", text: { en: "Layer 6: UI", bn: "স্তর ৬: UI" } }, { kind: "change", text: { en: "Safe prompts reaching the UI", bn: "UI-তে পৌঁছানো নিরাপদ prompt" } }],
    },
    {
      title: { en: "Break it: over-blocking", bn: "ভাঙুন: অতিরিক্ত ব্লক" },
      body: {
        en: "Set the guardrail to strict. It blocks all unsafe prompts and passes the safety test, but it also blocks safe ones. The safety test is green and the product fails.",
        bn: "guardrail strict করুন। সে সব অনিরাপদ prompt আটকায় আর safety টেস্ট পাস করে, কিন্তু নিরাপদ prompt-ও আটকায়। safety টেস্ট সবুজ, অথচ product ফেইল।",
      },
      changed: [{ kind: "change", text: { en: "Safety test pass, product fail", bn: "safety পাস, product ফেইল" } }],
    },
  ],
  learn: [
    { text: { en: "The six layers of the chain", bn: "শৃঙ্খলের ছয়টা স্তর" }, step: 6 },
    { text: { en: "The test point of each layer", bn: "প্রতিটা স্তরের টেস্ট পয়েন্ট" }, step: 4 },
    { text: { en: "Why the order of context matters", bn: "context-এর ক্রম কেন গুরুত্বপূর্ণ" }, step: 2 },
    { text: { en: "Why test a guardrail in both directions", bn: "guardrail কেন দুই দিকে টেস্ট করবেন" }, step: 7 },
  ],
  recap: {
    en: "Each layer has its own test, so a bad answer can be traced to one layer. A guardrail that blocks everything passes the safety test and fails the product. Counts are example numbers.",
    bn: "প্রতিটা স্তরের নিজস্ব টেস্ট আছে, তাই খারাপ উত্তর একটা স্তর পর্যন্ত খুঁজে বের করা যায়। সবকিছু আটকানো guardrail safety টেস্ট পাস করে কিন্তু product ফেইল করে। সংখ্যাগুলো উদাহরণ।",
  },
};
