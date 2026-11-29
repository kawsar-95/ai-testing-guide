import type { VisualDef } from "./defs.ts";

/** The text of the black-box visual. */
export const DEF: VisualDef = {
  id: "fundamentals-black-box",
  title: { en: "Boundary values catch the off-by-one", bn: "বাউন্ডারি মান off-by-one ধরে ফেলে" },
  promise: {
    en: "Split a field into partitions, test its boundaries with 2-value then 3-value BVA, and see a wrong condition slip past or get caught.",
    bn: "একটা ফিল্ডকে পার্টিশনে ভাগ করুন, 2-value আর 3-value BVA দিয়ে বাউন্ডারি টেস্ট করুন, আর দেখুন ভুল শর্ত পার পেয়ে যায় নাকি ধরা পড়ে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A field with a range", bn: "সীমাওয়ালা একটা ফিল্ড" },
      body: {
        en: "The page's example: a system accepts the age of members only from 18 to 100. A black-box test uses this specification, not the code.",
        bn: "পেজের উদাহরণ: একটা সিস্টেম সদস্যদের বয়স শুধু 18 থেকে 100 পর্যন্ত নেয়। ব্ল্যাক-বক্স টেস্ট কোড নয়, এই স্পেসিফিকেশন ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "Age field: 18 to 100", bn: "বয়সের ফিল্ড: 18 থেকে 100" } }],
    },
    {
      title: { en: "Three partitions", bn: "তিনটা পার্টিশন" },
      body: {
        en: "Equivalence partitioning splits the values into partitions: 17 or less (invalid), 18 to 100 (valid), 101 or more (invalid). They do not overlap.",
        bn: "ইকুইভ্যালেন্স পার্টিশনিং মানগুলোকে পার্টিশনে ভাগ করে: 17 বা কম (অবৈধ), 18 থেকে 100 (বৈধ), 101 বা বেশি (অবৈধ)। এগুলো ওভারল্যাপ করে না।",
      },
      changed: [{ kind: "change", text: { en: "One field becomes 3 partitions", bn: "একটা ফিল্ড হলো 3টা পার্টিশন" } }],
    },
    {
      title: { en: "One test each", bn: "প্রতিটায় একটা টেস্ট" },
      body: {
        en: "One test for each partition is enough. The tutorial's working picks 10, 50 and 120. Three tests exercise 3 of 3 partitions: 100% coverage.",
        bn: "প্রতিটা পার্টিশনের জন্য একটা টেস্ট যথেষ্ট। টিউটোরিয়ালের হিসাবে বাছা হয় 10, 50 ও 120। তিনটা টেস্ট 3টার মধ্যে 3টা পার্টিশন ছোঁয়: 100% কভারেজ।",
      },
      changed: [{ kind: "add", text: { en: "Tests 10, 50, 120: 3 / 3", bn: "টেস্ট 10, 50, 120: 3 / 3" } }],
    },
    {
      title: { en: "Mark the boundaries", bn: "বাউন্ডারি চিহ্নিত করুন" },
      body: {
        en: "Developers make more errors at boundaries. The boundary values are the minimum and maximum of a partition: 17, 18, 100 and 101. That is 4 boundary values.",
        bn: "ডেভেলপাররা বাউন্ডারিতে বেশি ভুল করেন। পার্টিশনের minimum ও maximum হলো বাউন্ডারি মান: 17, 18, 100 ও 101। মোট 4টা বাউন্ডারি মান।",
      },
      changed: [{ kind: "add", text: { en: "Boundary values 17, 18, 100, 101", bn: "বাউন্ডারি মান 17, 18, 100, 101" } }],
    },
    {
      title: { en: "Run BVA tests", bn: "BVA টেস্ট চালান" },
      body: {
        en: "2-value BVA tests each boundary and its closest neighbour: 4 values. 3-value BVA tests the boundary and both neighbours: 8 values. Use the switch.",
        bn: "2-value BVA প্রতিটা বাউন্ডারি আর তার সবচেয়ে কাছের প্রতিবেশী টেস্ট করে: 4টা মান। 3-value BVA বাউন্ডারি আর দুই প্রতিবেশী টেস্ট করে: 8টা মান। সুইচ ব্যবহার করুন।",
      },
      changed: [{ kind: "add", text: { en: "2-value: 4 tests", bn: "2-value: 4টা টেস্ট" } }, { kind: "change", text: { en: "3-value: 8 tests", bn: "3-value: 8টা টেস্ট" } }],
    },
    {
      title: { en: "Compare the coverage", bn: "কভারেজ তুলনা করুন" },
      body: {
        en: "3-value BVA is more rigorous. If you run only the 4 values of the 2-value set, the 3-value coverage is 4 / 8 = 50%. Dashed values are never tested.",
        bn: "3-value BVA বেশি কঠোর। শুধু 2-value সেটের 4টা মান চালালে 3-value কভারেজ 4 / 8 = 50%। ড্যাশ-দেওয়া মানগুলো কখনো টেস্ট হয় না।",
      },
      changed: [{ kind: "change", text: { en: "2-value gives 4 / 8 = 50%", bn: "2-value দেয় 4 / 8 = 50%" } }],
    },
    {
      title: { en: "Break the code", bn: "কোড ভাঙুন" },
      body: {
        en: "The syllabus example: the spec says if (x ≤ 10), the code says if (x = 10). Data 10 and 11 cannot find it. The 3-value data x = 9 is likely to.",
        bn: "সিলেবাসের উদাহরণ: স্পেক বলে if (x ≤ 10), কোড বলে if (x = 10)। 10 ও 11 ডেটা এটা ধরতে পারে না। 3-value ডেটা x = 9 সম্ভবত ধরবে।",
      },
      changed: [{ kind: "add", text: { en: "Bug: x = 10, not x ≤ 10", bn: "বাগ: x ≤ 10-এর বদলে x = 10" } }, { kind: "change", text: { en: "Only x = 9 fails", bn: "শুধু x = 9 ব্যর্থ হয়" } }],
    },
  ],
  learn: [
    { text: { en: "How partitions give one test each", bn: "পার্টিশন কীভাবে প্রতিটায় একটা টেস্ট দেয়" }, step: 2 },
    { text: { en: "Which values are boundary values", bn: "কোন মানগুলো বাউন্ডারি মান" }, step: 3 },
    { text: { en: "2-value vs 3-value BVA", bn: "2-value বনাম 3-value BVA" }, step: 4 },
    { text: { en: "Why the neighbour x = 9 finds the bug", bn: "প্রতিবেশী x = 9 কেন বাগ ধরে" }, step: 6 },
  ],
  recap: {
    en: "Partitions give one test each. Boundaries get more errors, so BVA tests them. 3-value BVA found the wrong condition that 2-value data missed.",
    bn: "পার্টিশন প্রতিটায় একটা টেস্ট দেয়। বাউন্ডারিতে ভুল বেশি হয়, তাই BVA সেগুলো টেস্ট করে। 3-value BVA সেই ভুল শর্ত ধরেছে, যা 2-value ডেটা মিস করেছে।",
  },
};
