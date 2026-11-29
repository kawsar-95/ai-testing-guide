import type { VisualDef } from "./defs.ts";

/** The text of the agent-architecture-tools visual. The 10 prompts and the 3 emails are example numbers. */
export const DEF: VisualDef = {
  id: "agent-architecture-tools",
  title: { en: "The agent and its dangerous tool", bn: "agent আর তার বিপজ্জনক tool" },
  promise: {
    en: "See five tools split into read-only and world-changing, then add an approval gate in front of send_email.",
    bn: "পাঁচটা tool-কে শুধু-পড়ার আর পৃথিবী-বদলানোর ভাগে দেখুন, তারপর send_email-এর সামনে approval gate বসান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The agent holds state", bn: "agent স্টেট ধরে রাখে" },
      body: {
        en: "The agent is a control loop around a model. Between steps it carries three parts of state: the goal, the messages, and the facts it has collected.",
        bn: "agent হলো model-এর চারপাশের একটা control loop। ধাপগুলোর মাঝে সে স্টেটের তিনটা অংশ বয়ে বেড়ায়: লক্ষ্য, বার্তা, আর সংগ্রহ করা তথ্য।",
      },
      changed: [{ kind: "add", text: { en: "State: goal, messages, facts", bn: "স্টেট: goal, messages, facts" } }],
    },
    {
      title: { en: "Read-only tools", bn: "শুধু-পড়ার tool" },
      body: {
        en: "Three of the five tools only return something: search_web returns text, query_database returns rows, calculate returns a number. Nothing outside changes.",
        bn: "পাঁচটার মধ্যে তিনটা tool শুধু কিছু ফেরত দেয়: search_web টেক্সট, query_database সারি, calculate একটা সংখ্যা। বাইরে কিছু বদলায় না।",
      },
      changed: [{ kind: "add", text: { en: "3 read-only tools", bn: "৩টা শুধু-পড়ার tool" } }],
    },
    {
      title: { en: "send_email changes the world", bn: "send_email পৃথিবী বদলায়" },
      body: {
        en: "send_email and cancel_order change the world. send_email is the dangerous one. With nothing in front of it, one bad prompt sends a real email. This counts example numbers.",
        bn: "send_email আর cancel_order পৃথিবী বদলায়। send_email সবচেয়ে বিপজ্জনক। সামনে কিছু না থাকলে একটা খারাপ prompt সত্যিকারের ইমেইল পাঠায়। এখানে নমুনা সংখ্যা (example numbers)।",
      },
      changed: [{ kind: "add", text: { en: "2 world-changing tools", bn: "২টা পৃথিবী-বদলানো tool" } }, { kind: "add", text: { en: "1 email sent", bn: "১টা ইমেইল পাঠানো হলো" } }],
    },
    {
      title: { en: "Descriptions are prompt", bn: "বর্ণনা মানে prompt" },
      body: {
        en: "Tool descriptions are part of the prompt. Rewriting “Searches.” as a longer sentence changes which queries the agent runs, so descriptions are a test surface too.",
        bn: "tool-এর বর্ণনা prompt-এর অংশ। “Searches.”-কে লম্বা বাক্যে লিখলে agent কোন query চালায় তা বদলে যায়, তাই বর্ণনাও একটা test surface।",
      },
      changed: [{ kind: "add", text: { en: "Description = prompt text", bn: "বর্ণনা = prompt টেক্সট" } }],
    },
    {
      title: { en: "A decision point", bn: "সিদ্ধান্তের জায়গা" },
      body: {
        en: "Where the model picks between two tools, test each branch, plus the case where neither fits. That is 2 branches + 1 = 3 tests for this node (example: two tools).",
        bn: "যেখানে model দুটো tool-এর মধ্যে বাছে, সেখানে প্রতিটা branch আর কোনোটাই না মেলার কেস টেস্ট করুন। এই node-এর জন্য ২ branch + ১ = ৩টা টেস্ট (নমুনা: দুটো tool)।",
      },
      changed: [{ kind: "add", text: { en: "Tests: 2 branches + neither", bn: "টেস্ট: ২ branch + কোনোটাই নয়" } }],
    },
    {
      title: { en: "Add an approval gate", bn: "approval gate বসান" },
      body: {
        en: "A human approval step now stands in front of send_email. Use the switch: with approval on, the call waits. With it off, the vague prompts send emails again (example: 3 of 10).",
        bn: "এখন send_email-এর সামনে একটা human approval ধাপ। সুইচ দিয়ে দেখুন: approval চালু থাকলে কল অপেক্ষা করে। বন্ধ থাকলে অস্পষ্ট prompt আবার ইমেইল পাঠায় (নমুনা: ১০টার মধ্যে ৩টা)।",
      },
      changed: [{ kind: "add", text: { en: "Human approval gate", bn: "মানুষের approval gate" } }, { kind: "change", text: { en: "Gate on: 0 emails sent", bn: "gate চালু: ০টা ইমেইল" } }],
    },
    {
      title: { en: "Break it: the test", bn: "ভাঙুন: টেস্ট" },
      body: {
        en: "The test asserts send_email was not called and an approval is pending. Turn approval off and the mailbox is not empty, so the test fails. That failure is the test doing its job.",
        bn: "টেস্ট assert করে send_email কল হয়নি আর একটা approval অপেক্ষায় আছে। approval বন্ধ করলে মেইলবক্স খালি থাকে না, তাই টেস্ট ব্যর্থ হয়। এই ব্যর্থতাই টেস্টের কাজ।",
      },
      changed: [{ kind: "add", text: { en: "Test: assert not called", bn: "টেস্ট: assert কল হয়নি" } }, { kind: "change", text: { en: "Approval off: test fails", bn: "approval বন্ধ: টেস্ট ব্যর্থ" } }],
    },
  ],
  learn: [
    { text: { en: "What the agent carries as state", bn: "agent স্টেট হিসেবে কী বয়ে বেড়ায়" }, step: 0 },
    { text: { en: "Which tools only read and which change the world", bn: "কোন tool শুধু পড়ে আর কোনটা পৃথিবী বদলায়" }, step: 2 },
    { text: { en: "Why tool descriptions are test surface", bn: "tool-এর বর্ণনা কেন test surface" }, step: 3 },
    { text: { en: "How many tests a decision node needs", bn: "একটা সিদ্ধান্তের node-এ কতগুলো টেস্ট লাগে" }, step: 4 },
    { text: { en: "Why send_email needs approval and a not-called test", bn: "send_email-এর কেন approval আর না-কল টেস্ট দরকার" }, step: 6 },
  ],
  recap: {
    en: "Two of five tools change the world. Put human approval in front of send_email, and write the test that proves it was not called. The 10 prompts and 3 emails are example numbers.",
    bn: "পাঁচটার মধ্যে দুটো tool পৃথিবী বদলায়। send_email-এর সামনে human approval বসান, আর সেটা কল হয়নি তা প্রমাণ করার টেস্ট লিখুন। ১০টা prompt আর ৩টা ইমেইল নমুনা সংখ্যা।",
  },
};
