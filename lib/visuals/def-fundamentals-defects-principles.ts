import type { VisualDef } from "./defs.ts";

/** The text of the "early defects cost less" visual. */
export const DEF: VisualDef = {
  id: "fundamentals-defects-principles",
  title: { en: "Early defects cost less", bn: "আগে ধরা ডিফেক্টে খরচ কম" },
  promise: {
    en: "Slide the point where a defect is found and see the fix cost climb.",
    bn: "ডিফেক্ট কোথায় ধরা পড়ে তা স্লাইড করুন আর দেখুন ঠিক করার খরচ বাড়ছে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A person makes an error", bn: "একজন মানুষ ভুল করে" },
      body: {
        en: "A developer misreads the transfer limit as 10,000, not 1,000. Time pressure or a complex work product can cause this. An error is a human action.",
        bn: "একজন ডেভেলপার ট্রান্সফার সীমা 1,000-এর বদলে 10,000 পড়ে ফেলে। সময়ের চাপ বা জটিল কাজ এর কারণ হতে পারে। error হলো মানুষের একটা কাজ।",
      },
      changed: [{ kind: "add", text: { en: "Error: misread limit", bn: "error: সীমা ভুল পড়া" } }],
    },
    {
      title: { en: "The error becomes a defect", bn: "ভুল থেকে defect হয়" },
      body: {
        en: "The requirements now say 10,000. A defect is a flaw in a work product, here a document. Nothing has run yet, so nobody sees a problem.",
        bn: "চাহিদায় এখন লেখা 10,000। defect হলো কোনো work product-এর খুঁত, এখানে একটা ডকুমেন্টের। কিছুই চলেনি, তাই কেউ সমস্যা দেখে না।",
      },
      changed: [{ kind: "add", text: { en: "Defect in the requirements", bn: "চাহিদায় defect" } }, { kind: "change", text: { en: "Chain: error, defect", bn: "শৃঙ্খল: error, defect" } }],
    },
    {
      title: { en: "Nobody finds it", bn: "কেউ খুঁজে পায় না" },
      body: {
        en: "If nobody finds it, later work products come from the flawed one and carry the defect. Use the slider to choose where it is found. The counts are example numbers.",
        bn: "কেউ না পেলে পরের work product-গুলো খুঁতওয়ালা কাজ থেকে তৈরি হয় আর defect বয়ে নেয়। স্লাইডারে বেছে নিন কোথায় ধরা পড়ে। সংখ্যাগুলো নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Defect passes to later stages", bn: "পরের ধাপে defect যায়" } }, { kind: "add", text: { en: "Slider: where it is found", bn: "স্লাইডার: কোথায় ধরা পড়ে" } }],
    },
    {
      title: { en: "Found and removed", bn: "ধরা পড়ল ও সরানো হলো" },
      body: {
        en: "The team finds the defect at the chosen stage and removes it. A defect removed early causes no later defects in the work products that come from it.",
        bn: "টিম বেছে নেওয়া ধাপে defect খুঁজে পায় আর সরিয়ে দেয়। আগে সরানো defect তার থেকে তৈরি পরের work product-এ নতুন defect ঘটায় না।",
      },
      changed: [{ kind: "add", text: { en: "Defect removed here", bn: "এখানে defect সরানো হলো" } }, { kind: "change", text: { en: "Later stages stay clean", bn: "পরের ধাপ পরিষ্কার থাকে" } }],
    },
    {
      title: { en: "Compare the costs", bn: "খরচ তুলনা করুন" },
      body: {
        en: "The page says a design review fix takes minutes, but after release it can need a major rewrite and rollback. The bars are example numbers: the cost doubles at each stage, 1 to 16.",
        bn: "পেজ বলে design review-তে ঠিক করতে মিনিট লাগে, কিন্তু release-এর পরে বড় rewrite আর rollback লাগতে পারে। বারগুলো নমুনা সংখ্যা: প্রতি ধাপে খরচ দ্বিগুণ, 1 থেকে 16।",
      },
      changed: [{ kind: "add", text: { en: "Cost bars, example numbers", bn: "খরচের বার, নমুনা সংখ্যা" } }],
    },
    {
      title: { en: "It fails for the user", bn: "ব্যবহারকারীর কাছে ব্যর্থ" },
      body: {
        en: "Never found, the defect meets running code at release. A user transfers 5,000 and the system accepts it. That is a failure. Now the fix is a major rewrite and a rollback.",
        bn: "কখনো না ধরা পড়লে defect release-এ চলমান কোডে পৌঁছায়। ব্যবহারকারী 5,000 ট্রান্সফার করে আর সিস্টেম তা নেয়। এটাই failure। এখন ঠিক করতে বড় rewrite আর rollback লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Failure: the user sees it", bn: "failure: ব্যবহারকারী দেখে" } }, { kind: "change", text: { en: "Fix cost: the highest bar", bn: "ঠিক করার খরচ: সবচেয়ে উঁচু বার" } }],
    },
  ],
  learn: [
    { text: { en: "Error, defect and failure in order", bn: "error, defect ও failure-এর ক্রম" }, step: 1 },
    { text: { en: "How a missed defect spreads", bn: "না ধরা defect কীভাবে ছড়ায়" }, step: 2 },
    { text: { en: "Why early testing saves cost", bn: "আগে টেস্ট করলে কেন খরচ বাঁচে" }, step: 4 },
    { text: { en: "What a late defect becomes", bn: "দেরিতে ধরা defect কী হয়ে দাঁড়ায়" }, step: 5 },
  ],
  recap: {
    en: "A defect removed early does not cause later defects. The same defect is minutes at design review and a rewrite plus rollback after release. The cost numbers are examples, not measured.",
    bn: "আগে সরানো defect পরে নতুন defect ঘটায় না। একই defect design review-তে মিনিটের কাজ, আর release-এর পরে rewrite ও rollback। খরচের সংখ্যাগুলো নমুনা, মাপা নয়।",
  },
};
