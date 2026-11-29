import type { VisualDef } from "./defs.ts";

/** The text of the AI-assisted security testing visual. The counts (5 claims, 1 invented) are example numbers. */
export const DEF: VisualDef = {
  id: "ai-security-assistant",
  title: { en: "The assistant proposes, you prove", bn: "অ্যাসিস্ট্যান্ট প্রস্তাব দেয়, আপনি প্রমাণ করেন" },
  promise: {
    en: "See what an assistant's claims do when you reproduce each one, and when you do not. Then see a hidden instruction in untrusted text.",
    bn: "প্রতিটা দাবি আপনি নিজে ঘটিয়ে দেখলে আর না দেখলে কী হয়, তা দেখুন। তারপর অবিশ্বস্ত লেখায় লুকানো নির্দেশ দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Give evidence, no secrets", bn: "প্রমাণ দিন, secret নয়" },
      body: {
        en: "You give the assistant the finding and the evidence. The token is replaced by a placeholder. No prompt holds a secret.",
        bn: "আপনি অ্যাসিস্ট্যান্টকে finding আর প্রমাণ দেন। টোকেনের জায়গায় placeholder বসে। কোনো prompt-এ secret থাকে না।",
      },
      changed: [{ kind: "add", text: { en: "Evidence with <token>", bn: "<token> সহ প্রমাণ" } }, { kind: "add", text: { en: "Secrets sent: 0", bn: "পাঠানো secret: 0" } }],
    },
    {
      title: { en: "Assistant proposes claims", bn: "অ্যাসিস্ট্যান্ট দাবি করে" },
      body: {
        en: "The assistant answers with findings. Here it makes 5 claims. One of them is invented, and it looks as credible as the others. These are example numbers.",
        bn: "অ্যাসিস্ট্যান্ট কয়েকটা finding দিয়ে উত্তর দেয়। এখানে সে 5টা দাবি করে। একটা বানানো, আর সেটা বাকিগুলোর মতোই বিশ্বাসযোগ্য দেখায়। সংখ্যাগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "5 claims, none proven yet", bn: "5টা দাবি, এখনো প্রমাণ নেই" } }],
    },
    {
      title: { en: "You reproduce each claim", bn: "প্রতিটা দাবি ঘটিয়ে দেখুন" },
      body: {
        en: "With the switch on, you send your own request to the lab for each claim. Four repeat. Claim 3 does not. With the switch off, you trust the answer and send nothing.",
        bn: "সুইচ চালু থাকলে প্রতিটা দাবির জন্য আপনি ল্যাবে নিজের অনুরোধ পাঠান। চারটা ঘটে। 3 নম্বর ঘটে না। সুইচ বন্ধ থাকলে আপনি উত্তরে ভরসা করেন, কিছু পাঠান না।",
      },
      changed: [{ kind: "add", text: { en: "Your request to the lab", bn: "ল্যাবে আপনার অনুরোধ" } }, { kind: "change", text: { en: "Verify on: 4 proven", bn: "যাচাই চালু: 4টা প্রমাণিত" } }],
    },
    {
      title: { en: "Verdict for the report", bn: "রিপোর্টের জন্য রায়" },
      body: {
        en: "Your requests decide, not the answer. Verified: 4 proven findings go into the report, and the false claim is dropped. Trusted: all 5 go in, with the false one.",
        bn: "সিদ্ধান্ত নেয় আপনার অনুরোধ, উত্তর নয়। যাচাই করলে 4টা প্রমাণিত finding রিপোর্টে যায়, ভুয়া দাবি বাদ পড়ে। ভরসা করলে 5টাই যায়, ভুয়াটাসহ।",
      },
      changed: [{ kind: "add", text: { en: "Report: 4 proven or 5 trusted", bn: "রিপোর্ট: 4 প্রমাণিত বা 5 ভরসায়" } }, { kind: "change", text: { en: "False claim dropped or kept", bn: "ভুয়া দাবি বাদ বা রয়ে গেল" } }],
    },
    {
      title: { en: "Ask for a fix", bn: "fix চান" },
      body: {
        en: "You give the vulnerable code and the OWASP cheat sheet, and ask for a fix. Check that any library it names exists before you install it.",
        bn: "আপনি দুর্বল code আর OWASP cheat sheet দিয়ে fix চান। উত্তরে কোনো library-র নাম এলে, install করার আগে দেখুন সেটা আছে কি না।",
      },
      changed: [{ kind: "add", text: { en: "Fix from the assistant", bn: "অ্যাসিস্ট্যান্টের fix" } }],
    },
    {
      title: { en: "Retest the attack", bn: "আক্রমণ আবার চালান" },
      body: {
        en: "You prove the fix by repeating the original attack in the lab. Verified: the attack is blocked. Trusted: nobody retested, so the fix is only a claim.",
        bn: "মূল আক্রমণটা ল্যাবে আবার চালিয়ে আপনি fix প্রমাণ করেন। যাচাই করলে আক্রমণ আটকে যায়। ভরসা করলে কেউ আবার চালায়নি, তাই fix শুধু একটা দাবি।",
      },
      changed: [{ kind: "add", text: { en: "Original attack, repeated", bn: "মূল আক্রমণ, আবার চালানো" } }, { kind: "change", text: { en: "Verified: attack blocked", bn: "যাচাই করলে: আক্রমণ আটকায়" } }],
    },
    {
      title: { en: "Page hides an instruction", bn: "পেজে লুকানো নির্দেশ" },
      body: {
        en: "In a security test, what you analyze is untrusted. A page can hide an instruction for the assistant. This is indirect prompt injection.",
        bn: "Security test-এ আপনি যা বিশ্লেষণ করেন, তা অবিশ্বস্ত। একটা পেজ অ্যাসিস্ট্যান্টের জন্য নির্দেশ লুকিয়ে রাখতে পারে। একে বলে indirect prompt injection।",
      },
      changed: [{ kind: "add", text: { en: "Untrusted page", bn: "অবিশ্বস্ত পেজ" } }, { kind: "add", text: { en: "Hidden instruction", bn: "লুকানো নির্দেশ" } }],
    },
    {
      title: { en: "Review before you approve", bn: "approve-এর আগে দেখুন" },
      body: {
        en: "The assistant proposes a command from the page. Review it before you approve it. If you approve it unseen, the page's instruction runs.",
        bn: "অ্যাসিস্ট্যান্ট পেজ থেকে একটা command প্রস্তাব করে। approve করার আগে তা দেখে নিন। না দেখে approve করলে পেজের নির্দেশ চলে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Command review gate", bn: "command দেখার ধাপ" } }, { kind: "change", text: { en: "Unseen approval: it runs", bn: "না দেখে approve: চলে যায়" } }],
    },
  ],
  learn: [
    { text: { en: "Why no secret goes into a prompt", bn: "prompt-এ কেন secret যায় না" }, step: 0 },
    { text: { en: "Why an assistant's claim is not yet a finding", bn: "অ্যাসিস্ট্যান্টের দাবি কেন এখনো finding নয়" }, step: 2 },
    { text: { en: "How a false claim reaches a report", bn: "ভুয়া দাবি কীভাবে রিপোর্টে পৌঁছায়" }, step: 3 },
    { text: { en: "How untrusted text injects an instruction", bn: "অবিশ্বস্ত লেখা কীভাবে নির্দেশ ঢোকায়" }, step: 6 },
    { text: { en: "Why you review commands before approval", bn: "approve-এর আগে command কেন দেখবেন" }, step: 7 },
  ],
  recap: {
    en: "The assistant proposes and you prove. Reproduced claims go into the report; a trusted one can be false. Review commands before you approve them. The counts are example numbers.",
    bn: "অ্যাসিস্ট্যান্ট প্রস্তাব দেয়, আপনি প্রমাণ করেন। ঘটিয়ে দেখা দাবিই রিপোর্টে যায়; ভরসা করা দাবি ভুয়া হতে পারে। approve-এর আগে command দেখে নিন। সংখ্যাগুলো উদাহরণ।",
  },
};
