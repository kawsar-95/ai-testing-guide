import type { VisualDef } from "./defs.ts";

/** The text of the workflow-automation visual. The event counts are example numbers. */
export const DEF: VisualDef = {
  id: "workflow-automation-funnel",
  title: { en: "A bug triage workflow, tested", bn: "একটা বাগ triage workflow, টেস্ট করা" },
  promise: {
    en: "Send five events down a trigger, filter, AI step, and human check, and see which ones drop and which fail.",
    bn: "পাঁচটা ইভেন্ট trigger, filter, AI ধাপ আর মানুষের যাচাইয়ের ভেতর দিয়ে পাঠান, আর দেখুন কোনগুলো বাদ পড়ে, কোনগুলো ব্যর্থ হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Webhook trigger fires", bn: "ওয়েবহুক trigger চলে" },
      body: {
        en: "A new issue in the bug tracker starts the flow. The webhook sends the event to your URL. Here 5 events arrive (example numbers).",
        bn: "বাগ ট্র্যাকারে নতুন issue flow শুরু করে। webhook ঘটনাটা আপনার URL-এ পাঠায়। এখানে 5টা ইভেন্ট আসে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "5 events at the trigger", bn: "trigger-এ 5টা ইভেন্ট" } }],
    },
    {
      title: { en: "Filter drops non-bugs", bn: "ফিল্টার বাগ নয় বাদ দেয়" },
      body: {
        en: "The filter keeps only issues with the label “bug”. 3 of the 5 pass. 2 are dropped, and the flow does not go on for them.",
        bn: "filter শুধু “bug” label-এর issue রাখে। 5টার মধ্যে 3টা পার হয়। 2টা বাদ পড়ে, তাদের জন্য flow আর এগোয় না।",
      },
      changed: [{ kind: "add", text: { en: "Filter: 3 pass, 2 dropped", bn: "filter: 3 পাস, 2 বাদ" } }],
    },
    {
      title: { en: "AI suggests severity", bn: "AI ধাপ severity প্রস্তাব করে" },
      body: {
        en: "The AI step suggests the component and the severity, as JSON. It only suggests. A person decides later.",
        bn: "AI ধাপ component আর severity প্রস্তাব করে, JSON হিসেবে। সে শুধু প্রস্তাব দেয়। সিদ্ধান্ত নেন পরে একজন মানুষ।",
      },
      changed: [{ kind: "add", text: { en: "3 events reach the AI step", bn: "3টা ইভেন্ট AI ধাপে পৌঁছায়" } }],
    },
    {
      title: { en: "Bad JSON from AI", bn: "AI থেকে ভুল JSON" },
      body: {
        en: "One of the 3 replies is bad JSON, so the next step cannot read it. That run fails. It shows only in the run log.",
        bn: "3টা উত্তরের একটা ভুল JSON, তাই পরের ধাপ সেটা পড়তে পারে না। সেই রান ব্যর্থ হয়। সেটা শুধু run log-এ দেখা যায়।",
      },
      changed: [{ kind: "add", text: { en: "1 failed run", bn: "1টা ব্যর্থ রান" } }],
    },
    {
      title: { en: "Comment is posted", bn: "কমেন্ট পোস্ট হয়" },
      body: {
        en: "The 2 good suggestions are posted as comments. The failed event posts nothing.",
        bn: "2টা ভালো প্রস্তাব কমেন্ট হিসেবে পোস্ট হয়। ব্যর্থ ইভেন্ট কিছুই পোস্ট করে না।",
      },
      changed: [{ kind: "add", text: { en: "2 comments posted", bn: "2টা কমেন্ট পোস্ট" } }],
    },
    {
      title: { en: "Human accepts or changes", bn: "মানুষ মানে বা বদলায়" },
      body: {
        en: "A tester accepts or changes each suggestion, for example the severity. The AI step does not act alone.",
        bn: "একজন টেস্টার প্রতিটা প্রস্তাব মেনে নেন বা বদলান, যেমন severity। AI ধাপ একা কাজ করে না।",
      },
      changed: [{ kind: "add", text: { en: "Tester decides", bn: "টেস্টার সিদ্ধান্ত নেন" } }],
    },
    {
      title: { en: "Silent or loud?", bn: "নীরব না জোরালো?" },
      body: {
        en: "With no error workflow, the failed event leaves no alert, and the day looks like “no bugs today”. Set an error workflow, which starts with the Error Trigger, and an alert fires.",
        bn: "error workflow না থাকলে ব্যর্থ ইভেন্টের কোনো অ্যালার্ট আসে না, আর দিনটা “আজ কোনো বাগ নেই”-এর মতো দেখায়। Error Trigger দিয়ে শুরু হওয়া error workflow সেট করলে অ্যালার্ট আসে।",
      },
      changed: [
        { kind: "change", text: { en: "Off: failure looks like a quiet day", bn: "বন্ধ: ব্যর্থতা শান্ত দিনের মতো" } },
        { kind: "change", text: { en: "On: an alert fires", bn: "চালু: অ্যালার্ট আসে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What a trigger, filter and action do", bn: "trigger, filter আর action কী করে" }, step: 2 },
    { text: { en: "Why an event can drop without an error", bn: "কেন একটা ইভেন্ট error ছাড়াই বাদ পড়তে পারে" }, step: 1 },
    { text: { en: "Where the human check sits", bn: "মানুষের যাচাই কোথায় বসে" }, step: 5 },
    { text: { en: "Why a silent failure looks like a quiet day", bn: "নীরব ব্যর্থতা কেন শান্ত দিনের মতো দেখায়" }, step: 6 },
  ],
  recap: {
    en: "5 events came in, 3 passed the filter, 1 failed on bad JSON, and 2 comments were posted. Without an error workflow, nobody hears about the failure. The numbers are examples.",
    bn: "5টা ইভেন্ট ঢুকল, 3টা filter পার হল, 1টা ভুল JSON-এ ব্যর্থ হল, আর 2টা কমেন্ট পোস্ট হল। error workflow ছাড়া ব্যর্থতার খবর কেউ পায় না। সংখ্যাগুলো নমুনা।",
  },
};
