import type { VisualDef } from "./defs.ts";

/** The text of the bug-hunt gate visual. */
export const DEF: VisualDef = {
  id: "case-bug-hunt-gate",
  title: { en: "The reviewer gate says PASS or BLOCKED", bn: "রিভিউয়ার গেট বলে PASS বা BLOCKED" },
  promise: {
    en: "Watch 6 draft bugs get BLOCKED, fixed and approved, then see 4 of 5 code-only claims rejected before the file is written.",
    bn: "৬টা খসড়া bug BLOCKED হয়, ঠিক হয়, অনুমোদন পায়, তারপর ফাইল লেখার আগেই কোড-থেকে-আসা ৫টার মধ্যে ৪টা বাতিল হয়, তা দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Skill drafts 6 bugs", bn: "স্কিল ৬টা bug লেখে" },
      body: {
        en: "Round 1 of the Send Money hunt. The find-bug skill drafts 6 bugs, reproduced with agent-browser and curl. The skill does not call the reviewer, so the main session must start it.",
        bn: "Send Money হান্টের প্রথম রাউন্ড। find-bug স্কিল ৬টা bug-এর খসড়া লেখে, agent-browser আর curl দিয়ে reproduce করা। স্কিল রিভিউয়ারকে ডাকে না, তাই মূল সেশনকে ডাকতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Draft: 6 bugs", bn: "খসড়া: ৬টা bug" } }, { kind: "add", text: { en: "Switch: reviewer started", bn: "সুইচ: রিভিউয়ার চালু" } }],
    },
    {
      title: { en: "Reviewer tries 10 checks", bn: "রিভিউয়ার ১০টা check চালায়" },
      body: {
        en: "The qa-reviewer-agent is read-only: no Write, Edit or Bash. It tries to disprove each bug with 10 checks, such as evidence vs claim and steps reproduce it.",
        bn: "qa-reviewer-agent শুধু পড়তে পারে: Write, Edit বা Bash নেই। সে ১০টা check দিয়ে প্রতিটা bug ভুল প্রমাণের চেষ্টা করে, যেমন প্রমাণ বনাম দাবি।",
      },
      changed: [{ kind: "add", text: { en: "Reviewer: read-only, 10 checks", bn: "রিভিউয়ার: শুধু পড়া, ১০ check" } }],
    },
    {
      title: { en: "Gate: BLOCKED", bn: "গেট: BLOCKED" },
      body: {
        en: "Any flagged or rejected bug means BLOCKED. In round 1 all 6 bugs are flagged and none is rejected. The gate stays shut, so bug.md cannot be written yet.",
        bn: "কোনো bug ফ্ল্যাগ বা বাতিল হলে গেট BLOCKED। প্রথম রাউন্ডে ৬টাই ফ্ল্যাগ হয়, বাতিল হয় একটাও না। গেট বন্ধ, তাই bug.md এখনই লেখা যায় না।",
      },
      changed: [{ kind: "change", text: { en: "Gate: BLOCKED, 6 flagged", bn: "গেট: BLOCKED, ৬টা ফ্ল্যাগ" } }],
    },
    {
      title: { en: "Fix, resend, PASS", bn: "ঠিক করুন, PASS" },
      body: {
        en: "Claude fixes the draft and sends it back to the reviewer, again and again until the gate is PASS. PASS needs every bug APPROVED. Now all 6 are approved.",
        bn: "Claude খসড়া ঠিক করে রিভিউয়ারের কাছে আবার পাঠায়, গেট PASS না হওয়া পর্যন্ত। PASS-এর জন্য প্রতিটা bug APPROVED লাগে। এখন ৬টাই অনুমোদিত।",
      },
      changed: [{ kind: "change", text: { en: "Gate: PASS, 6 approved", bn: "গেট: PASS, ৬টা অনুমোদিত" } }],
    },
    {
      title: { en: "Round 2: 5 code-only", bn: "রাউন্ড ২: ৫টা কোড-থেকে" },
      body: {
        en: "Round 2 has no reproduction. Claude sends 5 candidates from code trace only. They look like bugs, but nobody has run them yet. The reviewer starts its checks again.",
        bn: "রাউন্ড ২-এ reproduce নেই। Claude শুধু কোড trace থেকে পাওয়া ৫টা প্রার্থী পাঠায়। দেখতে bug মনে হয়, কিন্তু কেউ চালায়নি। রিভিউয়ার আবার check শুরু করে।",
      },
      changed: [{ kind: "add", text: { en: "5 code-only candidates", bn: "৫টা কোড-থেকে প্রার্থী" } }],
    },
    {
      title: { en: "4 rejected, 1 approved", bn: "৪টা বাতিল, ১টা অনুমোদিত" },
      body: {
        en: "The reviewer rejects 4: for example, the requirements apply the wallet cap to Deposit and Stripe only. One candidate is approved after two rounds of fixes: SM-L03. Rejected claims are removed.",
        bn: "রিভিউয়ার ৪টা বাতিল করে: যেমন requirement অনুযায়ী wallet cap শুধু Deposit আর Stripe-এ খাটে। দুই রাউন্ড ঠিক করার পর ১টা অনুমোদিত: SM-L03। বাতিলগুলো বাদ যায়।",
      },
      changed: [{ kind: "change", text: { en: "4 rejected, 1 approved", bn: "৪টা বাতিল, ১টা অনুমোদিত" } }, { kind: "change", text: { en: "Gate: PASS again", bn: "গেট: আবার PASS" } }],
    },
    {
      title: { en: "Report written", bn: "রিপোর্ট লেখা হলো" },
      body: {
        en: "The reviewer cannot write the report, so only the main session writes bug.md, after PASS. It has 7 bugs: 2 High, 2 Medium, 3 Low. Switch the reviewer off to see what slips in (example numbers).",
        bn: "রিভিউয়ার রিপোর্ট লিখতে পারে না, তাই PASS-এর পর শুধু মূল সেশন bug.md লেখে। এতে ৭টা bug: ২ High, ২ Medium, ৩ Low। রিভিউয়ার বন্ধ করে দেখুন কী ঢুকে যায় (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "bug.md: 7 bugs", bn: "bug.md: ৭টা bug" } }, { kind: "change", text: { en: "Reviewer off: 11 claims in", bn: "রিভিউয়ার বন্ধ: ১১টা ঢোকে" } }],
    },
  ],
  learn: [
    { text: { en: "Gate is PASS only if every bug is approved", bn: "প্রতিটা bug অনুমোদিত হলেই গেট PASS" }, step: 3 },
    { text: { en: "The reviewer only reads; it cannot change evidence", bn: "রিভিউয়ার শুধু পড়ে, প্রমাণ বদলাতে পারে না" }, step: 1 },
    { text: { en: "Code-only claims get rejected by the reviewer", bn: "শুধু কোড থেকে আসা দাবি রিভিউয়ার বাতিল করে" }, step: 5 },
    { text: { en: "Only the main session writes the report, after PASS", bn: "PASS-এর পর শুধু মূল সেশন রিপোর্ট লেখে" }, step: 6 },
  ],
  recap: {
    en: "The gate is binary: PASS or BLOCKED. Write the report only after PASS, and start the reviewer yourself because the skill does not. The 11 claims with the reviewer off are an example, not from the page.",
    bn: "গেট দুই রকম: PASS বা BLOCKED। রিপোর্ট শুধু PASS-এর পর লিখুন, আর রিভিউয়ার নিজে চালু করুন কারণ স্কিল করে না। রিভিউয়ার বন্ধ থাকলে ১১টা দাবি উদাহরণ, পাতা থেকে নয়।",
  },
};
