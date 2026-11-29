import type { VisualDef } from "./defs.ts";

/** The text of the Meeting Intelligence visual. The rule counts (5, 4, 1), BUG-142 and "fix now" are example numbers. */
export const DEF: VisualDef = {
  id: "meeting-intelligence",
  title: { en: "From meeting audio to checked tests", bn: "মিটিংয়ের অডিও থেকে যাচাই করা টেস্ট" },
  promise: {
    en: "Watch a call become a transcript and a summary, then see a rule the summary dropped and check it back in.",
    bn: "একটা কল কীভাবে ট্রান্সক্রিপ্ট ও সারাংশ হয় দেখুন, তারপর সারাংশ যে নিয়মটা বাদ দিল তা খুঁজে ফিরিয়ে আনুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Bot joins the call", bn: "বট কলে যোগ দেয়" },
      body: {
        en: "Most tools join the call as a bot. It is listed with the other people in the meeting. In Google Meet, the host must let it in first.",
        bn: "বেশিরভাগ টুল একটা বট হিসেবে কলে যোগ দেয়। মিটিংয়ে অন্যদের সাথে সেও তালিকায় থাকে। Google Meet-এ হোস্টকে আগে তাকে ঢুকতে দিতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Notetaker bot in the call", bn: "কলে নোটটেকার বট" } }],
    },
    {
      title: { en: "Consent notice sent", bn: "সম্মতির নোটিশ" },
      body: {
        en: "Recording has rules. Use the consent features of the tool, and say at the start that the call is recorded. Follow the consent laws that apply.",
        bn: "রেকর্ডিংয়ের নিয়ম আছে। টুলের consent ফিচার ব্যবহার করুন, আর শুরুতেই বলুন যে কল রেকর্ড হচ্ছে। প্রযোজ্য সম্মতির আইন মানুন।",
      },
      changed: [{ kind: "add", text: { en: "Consent notice to everyone", bn: "সবাইকে সম্মতির নোটিশ" } }],
    },
    {
      title: { en: "Audio becomes transcript", bn: "অডিও হয় ট্রান্সক্রিপ্ট" },
      body: {
        en: "The bot hears the meeting and makes a transcript. You can search it. Here it holds 5 rule sentences, such as “must” and “only if” (example numbers).",
        bn: "বট মিটিং শোনে আর ট্রান্সক্রিপ্ট বানায়। এটা সার্চ করা যায়। এখানে তাতে “must” ও “only if”-এর মতো 5টা নিয়মের বাক্য আছে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Transcript: 5 rules", bn: "ট্রান্সক্রিপ্ট: 5টা নিয়ম" } }],
    },
    {
      title: { en: "Summary is written", bn: "সারাংশ লেখা হয়" },
      body: {
        en: "AI makes a summary from the transcript: recap, key points, next steps. But it keeps only 4 of the 5 rules. The gap is 1 (example numbers).",
        bn: "AI ট্রান্সক্রিপ্ট থেকে সারাংশ বানায়: রিক্যাপ, মূল পয়েন্ট, পরের ধাপ। কিন্তু সে 5টার মধ্যে মাত্র 4টা নিয়ম রাখে। ফাঁক 1 (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Summary: 4 rules", bn: "সারাংশ: 4টা নিয়ম" } }, { kind: "change", text: { en: "Gap: 1 rule dropped", bn: "ফাঁক: 1টা নিয়ম বাদ" } }],
    },
    {
      title: { en: "Search a bug ID", bn: "বাগ ID সার্চ করুন" },
      body: {
        en: "After a triage call, search the transcript for each bug ID. The ID BUG-142 is an example. The transcript holds the decision as evidence.",
        bn: "ট্রায়াজ কলের পরে প্রতিটা বাগ ID দিয়ে ট্রান্সক্রিপ্টে সার্চ করুন। BUG-142 একটা নমুনা ID। ট্রান্সক্রিপ্টে সিদ্ধান্তটা প্রমাণ হয়ে থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Search: BUG-142", bn: "সার্চ: BUG-142" } }],
    },
    {
      title: { en: "Decision moves to ticket", bn: "সিদ্ধান্ত যায় টিকেটে" },
      body: {
        en: "Copy the decision (fix now, defer, or reject) into the ticket on the same day. A decision in a ticket is easy to follow up.",
        bn: "সিদ্ধান্তটা (এখনই ঠিক করা, পরে করা, বা বাতিল) সেদিনই টিকেটে কপি করুন। টিকেটে থাকা সিদ্ধান্ত ফলো-আপ করা সহজ।",
      },
      changed: [{ kind: "add", text: { en: "Ticket: fix now", bn: "টিকেট: এখনই ঠিক" } }],
    },
    {
      title: { en: "Trust or check", bn: "ভরসা নাকি যাচাই" },
      body: {
        en: "Write test cases. If you trust the summary, the rule “only for admin users” is lost: gap 1. Check against the transcript and all 5 rules are in: gap 0.",
        bn: "টেস্ট কেস লিখুন। সারাংশে ভরসা করলে “only for admin users” নিয়মটা হারায়: ফাঁক 1। ট্রান্সক্রিপ্টে মিলিয়ে নিলে 5টা নিয়মই থাকে: ফাঁক 0।",
      },
      changed: [{ kind: "add", text: { en: "Test cases from the rules", bn: "নিয়ম থেকে টেস্ট কেস" } }, { kind: "change", text: { en: "Check: gap back to 0", bn: "যাচাই: ফাঁক আবার 0" } }],
    },
  ],
  learn: [
    { text: { en: "How a notetaker bot joins a call", bn: "নোটটেকার বট কীভাবে কলে যোগ দেয়" }, step: 0 },
    { text: { en: "Why consent comes before recording", bn: "রেকর্ডিংয়ের আগে কেন সম্মতি লাগে" }, step: 1 },
    { text: { en: "How a summary can drop a rule", bn: "সারাংশ কীভাবে একটা নিয়ম বাদ দিতে পারে" }, step: 3 },
    { text: { en: "How a decision reaches the ticket", bn: "সিদ্ধান্ত কীভাবে টিকেটে পৌঁছায়" }, step: 5 },
    { text: { en: "Why you check rules in the transcript", bn: "ট্রান্সক্রিপ্টে নিয়ম কেন মিলিয়ে নেবেন" }, step: 6 },
  ],
  recap: {
    en: "A summary is a draft, not the record. Check each rule in the transcript before it goes into a test case. The counts 5, 4 and 1 are example numbers.",
    bn: "সারাংশ একটা খসড়া, আসল রেকর্ড নয়। টেস্ট কেসে নেওয়ার আগে প্রতিটা নিয়ম ট্রান্সক্রিপ্টে মিলিয়ে নিন। 5, 4 ও 1 নমুনা সংখ্যা।",
  },
};
