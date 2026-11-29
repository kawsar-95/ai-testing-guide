import type { VisualDef } from "./defs.ts";

/** The text of the test-charters visual. Elapsed minutes are example numbers. */
export const DEF: VisualDef = {
  id: "agentic-qa-test-charters",
  title: { en: "A rule earns its confidence", bn: "একটা রুল তার আস্থা অর্জন করে" },
  promise: {
    en: "Watch a hidden rule go from a guess to a confirmed expected result, and see what happens when only the code backs it.",
    bn: "একটা লুকানো রুল আন্দাজ থেকে নিশ্চিত expected result হয়ে ওঠা দেখুন, আর শুধু কোড সমর্থন করলে কী হয় দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The charter sets the mission", bn: "চার্টার মিশন ঠিক করে" },
      body: {
        en: "A test charter is a mission for one session, with a 45 min time box. The rule table is empty. There is no spec, so the tester must find the expected result.",
        bn: "টেস্ট চার্টার হলো একটা সেশনের মিশন, ৪৫ মিনিটের time box-সহ। রুল টেবিল খালি। কোনো spec নেই, তাই টেস্টারকে expected result খুঁজে বের করতে হবে।",
      },
      changed: [{ kind: "add", text: { en: "Charter CH-1, 45 min time box", bn: "চার্টার CH-1, 45 min time box" } }],
    },
    {
      title: { en: "Spot a hidden rule", bn: "লুকানো রুল ধরুন" },
      body: {
        en: "The tester spots a rule that no document states, from a name or a comment. Confidence is Low. Every rule starts as “to confirm”. Time numbers are example numbers.",
        bn: "টেস্টার এমন একটা রুল ধরে, যা কোনো ডকুমেন্টে লেখা নেই, একটা নাম বা comment থেকে। আস্থা Low। প্রতিটা রুল “নিশ্চিত করতে হবে” দিয়ে শুরু হয়। সময়ের সংখ্যা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Rule in the table: Low", bn: "টেবিলে রুল: Low" } }],
    },
    {
      title: { en: "Read the code", bn: "কোড পড়ুন" },
      body: {
        en: "Claude reads the code and finds the rule there. One source backs it, so confidence is Medium. The code says what was built, not what was meant.",
        bn: "Claude কোড পড়ে আর সেখানে রুলটা পায়। একটা উৎস সমর্থন করছে, তাই আস্থা Medium। কোড বলে কী বানানো হয়েছে, কী বোঝানো হয়েছিল তা নয়।",
      },
      changed: [{ kind: "add", text: { en: "Source 1: the code", bn: "উৎস 1: কোড" } }, { kind: "change", text: { en: "Confidence: Medium", bn: "আস্থা: Medium" } }],
    },
    {
      title: { en: "Check the seed data", bn: "সিড ডেটা দেখুন" },
      body: {
        en: "A read-only database query looks for a second, separate source. Switch on “only the code supports it” to see a rule with no match. With two sources, confidence is High.",
        bn: "একটা read-only ডেটাবেস কুয়েরি দ্বিতীয়, আলাদা উৎস খোঁজে। “শুধু কোড সমর্থন করে” চালু করে মিল-ছাড়া রুল দেখুন। দুটো উৎস থাকলে আস্থা High।",
      },
      changed: [{ kind: "add", text: { en: "Source 2: seed data", bn: "উৎস 2: সিড ডেটা" } }, { kind: "change", text: { en: "Two sources: High", bn: "দুটো উৎস: High" } }],
    },
    {
      title: { en: "Ask the business", bn: "ব্যবসার লোককে জিজ্ঞেস করুন" },
      body: {
        en: "High confidence is still “to confirm”. The rule goes to a stakeholder as a question. Only the business can say what was meant.",
        bn: "High আস্থা হলেও রুল এখনো “নিশ্চিত করতে হবে”। রুলটা প্রশ্ন হিসেবে stakeholder-এর কাছে যায়। কী বোঝানো হয়েছিল, তা শুধু ব্যবসার লোক বলতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Question to the business", bn: "ব্যবসার কাছে প্রশ্ন" } }],
    },
    {
      title: { en: "The answer decides", bn: "উত্তরই ঠিক করে" },
      body: {
        en: "A stakeholder's answer makes a rule an expected result. A rule that only the code supports gets no such answer. It stays a question and a suspected defect, like R6 with HTTP 208.",
        bn: "stakeholder-এর উত্তর একটা রুলকে expected result বানায়। যে রুলকে শুধু কোড সমর্থন করে, সে এমন উত্তর পায় না। সে প্রশ্ন আর suspected defect থাকে, যেমন R6 আর HTTP 208।",
      },
      changed: [{ kind: "change", text: { en: "Confirmed, or suspected defect", bn: "নিশ্চিত, বা suspected defect" } }],
    },
    {
      title: { en: "What you write down", bn: "কী লিখে রাখবেন" },
      body: {
        en: "A confirmed rule becomes a test case. A code-only rule goes into a defect report as a question. The session ends inside the 45 min time box. Elapsed minutes are examples.",
        bn: "নিশ্চিত রুল থেকে টেস্ট কেস হয়। শুধু-কোডের রুল প্রশ্ন হিসেবে ত্রুটির রিপোর্টে যায়। সেশন 45 min time box-এর মধ্যে শেষ হয়। কেটে যাওয়া মিনিট নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Test case or defect report", bn: "টেস্ট কেস বা ত্রুটির রিপোর্ট" } }],
    },
  ],
  recap: {
    en: "Two separate sources raise confidence to High, but only the business answer makes an expected result. A rule that only the code supports stays a question.",
    bn: "দুটো আলাদা উৎস আস্থা High করে, কিন্তু expected result বানায় শুধু ব্যবসার উত্তর। যে রুলকে শুধু কোড সমর্থন করে, সে প্রশ্নই থাকে।",
  },
  learn: [
    { text: { en: "What a test charter is", bn: "টেস্ট চার্টার কী" }, step: 0 },
    { text: { en: "Low, Medium and High confidence", bn: "Low, Medium ও High আস্থা" }, step: 3 },
    { text: { en: "Why two separate sources matter", bn: "দুটো আলাদা উৎস কেন জরুরি" }, step: 3 },
    { text: { en: "Only the business makes an expected result", bn: "শুধু ব্যবসার উত্তরই expected result বানায়" }, step: 5 },
    { text: { en: "A code-only rule is a question", bn: "শুধু-কোডের রুল একটা প্রশ্ন" }, step: 5 },
  ],
};
