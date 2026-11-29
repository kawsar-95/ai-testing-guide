import type { VisualDef } from "./defs.ts";

/** The text of the virtual-assistant-testing visual. All numbers are example numbers. */
export const DEF: VisualDef = {
  id: "virtual-assistant-testing",
  title: { en: "Intent, fallback and handoff rates", bn: "Intent, fallback ও handoff-এর হার" },
  promise: {
    en: "Route test utterances and watch which behaviour hides a weak rate.",
    bn: "টেস্ট utterance পাঠান আর দেখুন কোন আচরণ দুর্বল হারকে লুকিয়ে রাখে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "An utterance arrives", bn: "একটা utterance আসে" },
      body: {
        en: "A tester sends one user message to the assistant. You know the intent of each test utterance. Example numbers: the set has 90 labelled utterances.",
        bn: "টেস্টার assistant-কে একটা ব্যবহারকারীর বার্তা পাঠায়। প্রতিটা test utterance-এর intent আপনি জানেন। উদাহরণ সংখ্যা: সেটে 90টি labelled utterance।",
      },
      changed: [{ kind: "add", text: { en: "Utterance: cancel my plan", bn: "বার্তা: cancel my plan" } }],
    },
    {
      title: { en: "Match one intent", bn: "একটা intent মেলান" },
      body: {
        en: "Intent classification picks one intent from a fixed set. The wrong intent sends the whole conversation the wrong way. Here it picks cancel, and the intent branch lights up.",
        bn: "Intent classification একটা নির্দিষ্ট সেট থেকে একটা intent বাছে। ভুল intent পুরো কথোপকথনকে ভুল পথে নেয়। এখানে সে cancel বাছে, আর intent শাখা জ্বলে ওঠে।",
      },
      changed: [{ kind: "add", text: { en: "Intent branch lights up", bn: "intent শাখা জ্বলে ওঠে" } }],
    },
    {
      title: { en: "Unclear: fallback", bn: "অস্পষ্ট: ফলব্যাক" },
      body: {
        en: "“It broke again” is unclear. The fallback should fire: the assistant says it cannot help and asks for detail. Fallback rate is correct fallbacks over should-fall-back cases. Example: 12 of 20.",
        bn: "“It broke again” অস্পষ্ট। fallback চালু হওয়া উচিত: assistant বলে সে সাহায্য করতে পারছে না আর বিস্তারিত চায়। Fallback rate হলো সঠিক fallback ÷ যেগুলোতে হওয়া উচিত। উদাহরণ: 20-এর মধ্যে 12।",
      },
      changed: [{ kind: "add", text: { en: "Fallback branch and its rate", bn: "fallback শাখা ও তার হার" } }],
    },
    {
      title: { en: "Hand off to a human", bn: "মানুষের কাছে হ্যান্ডঅফ" },
      body: {
        en: "“I want to speak to a human” should end in a handoff. Handoff rate is correct escalations over escalation cases. Example: 7 of 10. The payload carries the context, so the human does not start from zero.",
        bn: "“I want to speak to a human” handoff-এ শেষ হওয়া উচিত। Handoff rate হলো সঠিক escalation ÷ escalation কেস। উদাহরণ: 10-এর মধ্যে 7। payload context বয়ে নেয়, তাই মানুষকে শূন্য থেকে শুরু করতে হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Handoff branch and its rate", bn: "handoff শাখা ও তার হার" } }],
    },
    {
      title: { en: "Accuracy per intent", bn: "intent অনুযায়ী accuracy" },
      body: {
        en: "Intent accuracy is correct over utterances, per intent. Example numbers: billing has 80 utterances at 95%, cancel has 10 utterances at 40%.",
        bn: "Intent accuracy হলো intent অনুযায়ী সঠিক ÷ utterance। উদাহরণ সংখ্যা: billing-এ 80টি utterance, 95%। cancel-এ 10টি utterance, 40%।",
      },
      changed: [{ kind: "add", text: { en: "Billing 95%, cancel 40%", bn: "billing 95%, cancel 40% হার" } }],
    },
    {
      title: { en: "Overall hides a gap", bn: "সামগ্রিক হার ফাঁক ঢাকে" },
      body: {
        en: "Overall accuracy is 89%, which looks fine. But the small cancel intent is at 40%. A large intent class hides a small one that is broken. Report per intent, with the counts.",
        bn: "সামগ্রিক accuracy 89%, দেখতে ঠিক। কিন্তু ছোট cancel intent 40%-এ। বড় intent class ভাঙা ছোটটাকে ঢেকে দেয়। intent অনুযায়ী, সংখ্যাসহ রিপোর্ট করুন।",
      },
      changed: [{ kind: "add", text: { en: "Overall 89% beside cancel 40%", bn: "সামগ্রিক 89%, পাশে cancel 40%" } }],
    },
    {
      title: { en: "Never escalates: harm", bn: "কখনো escalate নয়: ক্ষতি" },
      body: {
        en: "A system that never escalates gives a policy answer to a harassment complaint. The handoff rate is 0 of 10 escalation cases. Example numbers.",
        bn: "যে সিস্টেম কখনো escalate করে না, সে harassment অভিযোগেও policy উত্তর দেয়। Handoff rate হলো 10টি escalation কেসের 0টি। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Handoff 0 / 10: harm", bn: "handoff 0 / 10: ক্ষতি" } }],
    },
    {
      title: { en: "Escalates all: shell", bn: "সব escalate: খোলস" },
      body: {
        en: "A system that escalates everything is a chatbot attached to a human queue, and users will leave. It scores 10 of 10 on escalation cases but also escalates normal requests. Test both directions.",
        bn: "যে সিস্টেম সবকিছু escalate করে সেটা মানুষের কিউয়ে লাগানো একটা chatbot, আর ব্যবহারকারীরা চলে যাবেন। সে escalation কেসে 10-এর 10 পায়, কিন্তু সাধারণ অনুরোধও escalate করে। দুই দিকই টেস্ট করুন।",
      },
      changed: [{ kind: "change", text: { en: "Normal requests escalated too", bn: "সাধারণ অনুরোধও escalate হয়" } }],
    },
  ],
  learn: [
    { text: { en: "The three behaviours: intent, fallback, handoff", bn: "তিনটা আচরণ: intent, fallback, handoff" }, step: 3 },
    { text: { en: "Why intent accuracy is reported per intent", bn: "কেন intent অনুযায়ী accuracy রিপোর্ট হয়" }, step: 5 },
    { text: { en: "Fallback and handoff are rates with a threshold", bn: "fallback ও handoff হলো threshold-সহ হার" }, step: 3 },
    { text: { en: "Handoff must be right in both directions", bn: "handoff দুই দিকেই ঠিক হতে হবে" }, step: 7 },
  ],
  recap: {
    en: "Measure intent accuracy per intent, not overall: 89% overall hid a 40% intent. Fallback and handoff are rates, and a handoff must be right in both directions. All numbers are examples.",
    bn: "intent অনুযায়ী accuracy মাপুন, সামগ্রিক নয়: সামগ্রিক 89% একটা 40%-এর intent ঢেকে দিয়েছিল। Fallback ও handoff হলো হার, আর handoff দুই দিকেই ঠিক হতে হবে। সব সংখ্যা উদাহরণ।",
  },
};
