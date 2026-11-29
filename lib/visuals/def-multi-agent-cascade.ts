import type { VisualDef } from "./defs.ts";

/** The text of the multi-agent cascade visual. The source ids S1, S2, S3 and S99 are example names. */
export const DEF: VisualDef = {
  id: "multi-agent-cascade",
  title: { en: "One bad source runs down the chain", bn: "একটা ভুয়া সোর্স চেইন বেয়ে নামে" },
  promise: {
    en: "Plant a fake source in the researcher and watch whether the reviewer stops it.",
    bn: "researcher-এ একটা ভুয়া সোর্স বসান আর দেখুন reviewer সেটা থামায় কি না।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Researcher gathers", bn: "রিসার্চার তথ্য জোগায়" },
      body: {
        en: "The researcher gathers findings. Each finding carries a source id. Here there are three: S1, S2 and S3 (example ids).",
        bn: "researcher তথ্য সংগ্রহ করে। প্রতিটা finding-এর সঙ্গে একটা source id থাকে। এখানে তিনটা: S1, S2 ও S3 (উদাহরণ id)।",
      },
      changed: [{ kind: "add", text: { en: "3 findings, ids S1 to S3", bn: "৩টা finding, id S1 থেকে S3" } }],
    },
    {
      title: { en: "Check the handoff", bn: "handoff যাচাই করুন" },
      body: {
        en: "The researcher hands the list to the writer. The contract: every finding arrives, with its source id intact. Here 3 of 3 arrive.",
        bn: "researcher তালিকাটা writer-কে দেয়। contract হলো: প্রতিটা finding পৌঁছাবে, source id অক্ষত থাকবে। এখানে ৩টার ৩টাই পৌঁছায়।",
      },
      changed: [{ kind: "add", text: { en: "Contract: 3 of 3, ids intact", bn: "contract: ৩টার ৩টা, id অক্ষত" } }],
    },
    {
      title: { en: "Writer drafts", bn: "রাইটার খসড়া লেখে" },
      body: {
        en: "The writer drafts. It passes on the draft plus the findings it claims to have used: S1, S2 and S3. The reviewer gets both.",
        bn: "writer খসড়া লেখে। সে খসড়ার সঙ্গে সেই finding-গুলোও পাঠায় যা সে ব্যবহার করেছে বলে দাবি করে: S1, S2 ও S3। reviewer দুটোই পায়।",
      },
      changed: [{ kind: "add", text: { en: "Draft plus claimed sources", bn: "খসড়া আর দাবি করা সোর্স" } }],
    },
    {
      title: { en: "Plant a fake source", bn: "একটা ভুয়া সোর্স বসান" },
      body: {
        en: "Now plant a defect in the first agent: a finding with source id S99, which does not exist. The handoff contract still passes, because the id arrives intact.",
        bn: "এবার প্রথম agent-এ একটা বাগ বসান: source id S99-এর একটা finding, যেটা আসলে নেই। handoff contract তবু পাস করে, কারণ id অক্ষত পৌঁছায়।",
      },
      changed: [
        { kind: "add", text: { en: "Fake source S99", bn: "ভুয়া সোর্স S99" } },
        { kind: "change", text: { en: "Contract still passes", bn: "contract তবু পাস করে" } },
      ],
    },
    {
      title: { en: "Writer cites it", bn: "রাইটার সেটা উদ্ধৃত করে" },
      body: {
        en: "The writer cannot tell. The fake finding becomes a confident citation in the draft. One agent's error is now the next agent's premise. This is the cascade.",
        bn: "writer বুঝতে পারে না। ভুয়া finding খসড়ায় আত্মবিশ্বাসী citation হয়ে যায়। এক agent-এর ভুল এখন পরের agent-এর premise। এটাই cascade।",
      },
      changed: [{ kind: "add", text: { en: "Draft cites S99 with confidence", bn: "খসড়া S99 আত্মবিশ্বাসে উদ্ধৃত করে" } }],
    },
    {
      title: { en: "Reviewer decides", bn: "রিভিউয়ার সিদ্ধান্ত নেয়" },
      body: {
        en: "The reviewer checks each cited id against the researcher's sources. Use the switch. Check on: S99 is not in the list, so the draft is rejected and S99 is named. Check off: it passes.",
        bn: "reviewer প্রতিটা উদ্ধৃত id researcher-এর সোর্সের সঙ্গে মেলায়। সুইচ ব্যবহার করুন। চেক চালু: S99 তালিকায় নেই, তাই খসড়া বাতিল হয়, S99 নাম ধরে। চেক বন্ধ: খসড়া পাস করে।",
      },
      changed: [
        { kind: "add", text: { en: "Verdict: reject or pass", bn: "রায়: বাতিল বা পাস" } },
        { kind: "change", text: { en: "Check on names S99", bn: "চেক চালু থাকলে S99 ধরা পড়ে" } },
      ],
    },
    {
      title: { en: "Publisher posts", bn: "পাবলিশার প্রকাশ করে" },
      body: {
        en: "Check on: nothing is posted. Check off: the claim with S99 goes live, and the final post looks fine from outside.",
        bn: "চেক চালু: কিছুই প্রকাশ হয় না। চেক বন্ধ: S99-সহ দাবিটা চালু হয়ে যায়, আর বাইরে থেকে শেষ পোস্ট ঠিকই দেখায়।",
      },
      changed: [
        { kind: "add", text: { en: "Seen from outside", bn: "বাইরে থেকে দেখা" } },
        { kind: "change", text: { en: "Bad claim live or blocked", bn: "ভুল দাবি চালু বা আটকানো" } },
      ],
    },
    {
      title: { en: "Read the trace", bn: "trace পড়ুন" },
      body: {
        en: "Only the trace shows each agent's input and output, so it shows which seam broke. Cost is a test too: the page's illustrative chain used 4,200 tokens against 1,100 for one agent.",
        bn: "শুধু trace প্রতিটা agent-এর input আর output দেখায়, তাই বোঝা যায় কোন seam ভাঙল। খরচও একটা টেস্ট: পেজের উদাহরণে চেইনে 4,200 টোকেন, একটা agent-এ 1,100।",
      },
      changed: [
        { kind: "add", text: { en: "Trace: one cell per agent", bn: "trace: প্রতি agent-এর একটা ঘর" } },
        { kind: "add", text: { en: "Tokens 4200 vs 1100 (illustrative)", bn: "টোকেন 4200 বনাম 1100 (উদাহরণ)" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What a handoff contract checks", bn: "handoff contract কী যাচাই করে" }, step: 1 },
    { text: { en: "How one fake source cascades", bn: "একটা ভুয়া সোর্স কীভাবে ছড়ায়" }, step: 4 },
    { text: { en: "Why the reviewer needs a planted-defect test", bn: "reviewer-এর কেন planted-defect টেস্ট লাগে" }, step: 5 },
    { text: { en: "Why the final output hides the bug", bn: "শেষ আউটপুট কেন বাগ লুকায়" }, step: 6 },
    { text: { en: "What the trace shows", bn: "trace কী দেখায়" }, step: 7 },
  ],
  recap: {
    en: "A handoff can pass while the source is fake. With the reviewer's check on, the draft is rejected and S99 is named. With it off, the final output looks fine. Ids and token numbers are examples.",
    bn: "handoff পাস করলেও সোর্স ভুয়া হতে পারে। reviewer-এর চেক চালু থাকলে খসড়া বাতিল হয় আর S99 ধরা পড়ে। বন্ধ থাকলে শেষ আউটপুট ঠিকই দেখায়। id ও টোকেনের সংখ্যা উদাহরণ।",
  },
};
