import type { VisualDef } from "./defs.ts";

/** The text of the prompting visual. The checklist is this tutorial's own; the item counts per step are example numbers. */
export const DEF: VisualDef = {
  id: "foundations-prompting",
  title: { en: "A prompt with a check beats a vague one", bn: "চেকসহ প্রম্পট অস্পষ্ট প্রম্পটের চেয়ে ভালো" },
  promise: {
    en: "Go from a vague prompt to a specific one, then switch the check on and see who decides that the task is done.",
    bn: "অস্পষ্ট প্রম্পট থেকে নির্দিষ্ট প্রম্পটে যান, তারপর চেক চালু করে দেখুন কাজ শেষ কি না তা কে ঠিক করে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Send a vague prompt", bn: "অস্পষ্ট প্রম্পট পাঠান" },
      body: {
        en: "The prompt says only “fix the login bug”. It names no file, no symptom and no check. Claude has to work out the rest.",
        bn: "প্রম্পটে শুধু “fix the login bug” লেখা। কোনো ফাইল, লক্ষণ বা চেকের নাম নেই। বাকিটা Claude-কে বুঝে নিতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Prompt: “fix the login bug”", bn: "প্রম্পট: “fix the login bug”" } }],
    },
    {
      title: { en: "Claude guesses", bn: "Claude অনুমান করে" },
      body: {
        en: "No checklist item is given, so Claude guesses the context, scope, constraints and check. It can say “done”, and “looks done” is all it has.",
        bn: "চেকলিস্টের কোনো আইটেম দেওয়া নেই, তাই Claude কনটেক্সট, স্কোপ, সীমাবদ্ধতা ও চেক অনুমান করে। সে “done” বলতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Claude says “done”, unchecked", bn: "Claude বলে “done”, যাচাই নেই" } }, { kind: "change", text: { en: "Guesses: 4 (example)", bn: "অনুমান: 4 (উদাহরণ)" } }],
    },
    {
      title: { en: "Add context and scope", bn: "কনটেক্সট ও স্কোপ দিন" },
      body: {
        en: "Name the file, the symptom and a constraint, such as @src/auth/ and avoid mocks. Example numbers: 3 of the 4 checklist items are given, so Claude guesses less.",
        bn: "ফাইল, লক্ষণ ও একটি সীমাবদ্ধতা বলুন, যেমন @src/auth/ আর avoid mocks। উদাহরণ সংখ্যা: চেকলিস্টের 4টির মধ্যে 3টি দেওয়া, তাই অনুমান কমে।",
      },
      changed: [{ kind: "change", text: { en: "Checklist: 3 of 4 given", bn: "চেকলিস্ট: 4-এর মধ্যে 3 দেওয়া" } }],
    },
    {
      title: { en: "Add a check", bn: "একটি চেক দিন" },
      body: {
        en: "Ask Claude to run a check, such as the auth tests. Use the switch. With no check, “looks done” is all Claude has. With a check, it runs it and sees red.",
        bn: "Claude-কে একটি চেক চালাতে বলুন, যেমন auth test। সুইচ ব্যবহার করুন। চেক না থাকলে “looks done”-ই সম্বল। চেক থাকলে সে চালায় এবং লাল দেখে।",
      },
      changed: [{ kind: "add", text: { en: "Verification: a check to run", bn: "যাচাই: চালানোর মতো চেক" } }, { kind: "change", text: { en: "First run is red", bn: "প্রথম রান লাল" } }],
    },
    {
      title: { en: "Check ends the task", bn: "চেক কাজ শেষ করে" },
      body: {
        en: "With a pass or fail check, Claude reads the result and iterates until it is green. A /goal or a Stop hook can gate the end. Without a check, it can stop at “looks done”.",
        bn: "পাস বা ফেল চেক থাকলে Claude ফলাফল পড়ে সবুজ না হওয়া পর্যন্ত আবার চেষ্টা করে। /goal বা Stop hook শেষটা আটকে রাখতে পারে। চেক ছাড়া সে “looks done”-এ থামে।",
      },
      changed: [{ kind: "change", text: { en: "Check green: verified", bn: "চেক সবুজ: যাচাই হয়েছে" } }, { kind: "change", text: { en: "No check: still unverified", bn: "চেক না থাকলে যাচাই নেই" } }],
    },
    {
      title: { en: "Stop gaming tests", bn: "টেস্ট ফাঁকি বন্ধ করুন" },
      body: {
        en: "A green run means nothing if Claude hard-coded the test inputs. Tell it not to hard-code values, and to report wrong tests instead of working around them.",
        bn: "Claude টেস্টের ইনপুট hard-code করলে সবুজ রানের কোনো মানে নেই। তাকে hard-code করতে মানা করুন এবং ভুল টেস্ট এড়িয়ে না গিয়ে জানাতে বলুন।",
      },
      changed: [{ kind: "add", text: { en: "Constraint: no hard-coded values", bn: "সীমাবদ্ধতা: hard-code নয়" } }],
    },
    {
      title: { en: "Second session reviews", bn: "দ্বিতীয় সেশন রিভিউ করে" },
      body: {
        en: "A second, fresh session reviews the diff. It is not biased toward code that Claude just wrote. Tell it to flag only gaps that affect correctness.",
        bn: "একটি নতুন দ্বিতীয় সেশন ডিফ রিভিউ করে। Claude-এর সদ্য লেখা কোডের প্রতি তার পক্ষপাত নেই। শুধু সঠিকতাকে প্রভাবিত করা ফাঁক জানাতে বলুন।",
      },
      changed: [{ kind: "add", text: { en: "Reviewer: a fresh session", bn: "রিভিউয়ার: নতুন সেশন" } }],
    },
  ],
  learn: [
    { text: { en: "Why a specific prompt needs fewer guesses", bn: "নির্দিষ্ট প্রম্পটে কেন অনুমান কম লাগে" }, step: 2 },
    { text: { en: "Why “looks done” is not done", bn: "“looks done” কেন শেষ নয়" }, step: 1 },
    { text: { en: "How a check gates the end of the task", bn: "চেক কীভাবে কাজের শেষ আটকায়" }, step: 4 },
    { text: { en: "Why a second session reviews better", bn: "দ্বিতীয় সেশন কেন ভালো রিভিউ করে" }, step: 6 },
  ],
  recap: {
    en: "A specific prompt makes Claude guess less. A check that Claude can run decides when the task is done. A fresh session can review the result.",
    bn: "নির্দিষ্ট প্রম্পটে Claude কম অনুমান করে। Claude চালাতে পারে এমন চেক ঠিক করে কাজ কখন শেষ। একটি নতুন সেশন ফলাফল রিভিউ করতে পারে।",
  },
};
