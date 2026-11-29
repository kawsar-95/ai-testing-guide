import type { VisualDef } from "./defs.ts";

/** The text of the performance-test-types visual. All VU, memory and data numbers are example numbers. */
export const DEF: VisualDef = {
  id: "k6-performance-test-types",
  title: { en: "Which question does each test ask?", bn: "প্রতিটা টেস্ট কোন প্রশ্ন করে?" },
  promise: {
    en: "Hit one system with different load shapes and see which weakness each type finds.",
    bn: "একটা সিস্টেমে আলাদা আলাদা load shape চালান আর দেখুন প্রতিটা টাইপ কোন দুর্বলতা ধরে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Load test: a typical day", bn: "লোড টেস্ট: সাধারণ দিন" },
      body: {
        en: "A load test uses the load of a typical day: ramp up, hold the average, ramp down. Here the average is 200 VUs, under the limit. It passes (example numbers).",
        bn: "লোড টেস্ট একটা সাধারণ দিনের load ব্যবহার করে: ramp up, গড় মানে থাকা, ramp down। এখানে গড় 200 VU, সীমার নিচে। টেস্ট পাস করে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Average load: 200 VUs", bn: "গড় load: 200 VU" } }],
    },
    {
      title: { en: "Capacity: find the limit", bn: "ক্যাপাসিটি: সীমা খুঁজুন" },
      body: {
        en: "A capacity test (breakpoint) ramps up until the system fails, to find its limits. Here the limit is 300 VUs. A person or failing thresholds stop the test (example numbers).",
        bn: "ক্যাপাসিটি টেস্ট (breakpoint) সিস্টেম ফেইল না করা পর্যন্ত load বাড়ায়, সীমা খুঁজতে। এখানে সীমা 300 VU। হাতে বা ফেইল হওয়া threshold টেস্ট থামায় (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Limit found: 300 VUs", bn: "সীমা পাওয়া গেল: 300 VU" } }],
    },
    {
      title: { en: "Stress: go past it", bn: "স্ট্রেস: সীমা পেরোন" },
      body: {
        en: "A stress test is heavier than usual, with a longer ramp-up. The peak here is 400 VUs, 100% above average, so it passes the limit and errors begin. Run it after load tests (example numbers).",
        bn: "স্ট্রেস টেস্টে load স্বাভাবিকের চেয়ে বেশি, ramp-up লম্বা। এখানে সর্বোচ্চ 400 VU, গড়ের চেয়ে 100% বেশি, তাই সীমা পেরোয় আর এরর শুরু হয়। লোড টেস্টের পরে চালান (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Peak 400 VUs, over the limit", bn: "সর্বোচ্চ 400 VU, সীমার উপরে" } }, { kind: "change", text: { en: "System shows errors", bn: "সিস্টেমে এরর দেখা দেয়" } }],
    },
    {
      title: { en: "Spike: sudden rush", bn: "স্পাইক: হঠাৎ ভিড়" },
      body: {
        en: "A spike test ramps up very fast to a very high load, with a brief plateau or none. Here 500 VUs arrive at once. Errors are common, so watch the backend (example numbers).",
        bn: "স্পাইক টেস্টে load খুব দ্রুত অনেক উঁচুতে ওঠে, plateau ছোট বা নেই। এখানে একসাথে 500 VU আসে। এরর সাধারণ, তাই backend দেখুন (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "500 VUs arrive at once", bn: "একসাথে 500 VU আসে" } }, { kind: "change", text: { en: "Plateau is brief", bn: "plateau ছোট" } }],
    },
    {
      title: { en: "Soak: hours of load", bn: "সোক: কয়েক ঘণ্টার load" },
      body: {
        en: "A soak test holds a normal load for hours, much longer than other tests. Move the slider: a short run looks fine. The memory gauge shows what time adds (example numbers).",
        bn: "সোক টেস্ট স্বাভাবিক load কয়েক ঘণ্টা ধরে রাখে, অন্য টেস্টের চেয়ে অনেক লম্বা। স্লাইডার সরান: ছোট রান ঠিক দেখায়। মেমরি গেজ দেখায় সময় কী যোগ করে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Normal load, long plateau", bn: "স্বাভাবিক load, লম্বা plateau" } }, { kind: "add", text: { en: "Memory gauge", bn: "মেমরি গেজ" } }],
    },
    {
      title: { en: "Leak shows late", bn: "লিক দেরিতে ধরা পড়ে" },
      body: {
        en: "Soak tests find problems that show only after long use, such as a memory leak. Here memory starts at 40% and grows 6% every hour, so it is full after 10 hours (example numbers).",
        bn: "সোক টেস্ট এমন সমস্যা ধরে যা শুধু লম্বা ব্যবহারের পরে দেখা দেয়, যেমন memory leak। এখানে মেমরি 40% থেকে শুরু হয়ে প্রতি ঘণ্টায় 6% বাড়ে, তাই 10 ঘণ্টায় পূর্ণ (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Memory line: full at 10 h", bn: "মেমরি রেখা: 10 h-এ পূর্ণ" } }, { kind: "change", text: { en: "A 10 min run misses it", bn: "10 min রানে ধরা পড়ে না" } }],
    },
    {
      title: { en: "Volume: data, not users", bn: "ভলিউম: ডেটা, ইউজার নয়" },
      body: {
        en: "A volume test checks that a large amount of data is handled without loss. The size of the data matters, not the number of users. This is the owner's meaning, not a k6 type (example numbers).",
        bn: "ভলিউম টেস্ট দেখে অনেক ডেটা তথ্য না হারিয়ে সামলানো হয় কি না। ডেটার আকার গুরুত্বপূর্ণ, ইউজারের সংখ্যা নয়। এটা owner-এর অর্থ, k6 টাইপ নয় (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Only 10 VUs, 50 GB of data", bn: "মাত্র 10 VU, 50 GB ডেটা" } }],
    },
  ],
  learn: [
    { text: { en: "What a load test checks", bn: "লোড টেস্ট কী যাচাই করে" }, step: 0 },
    { text: { en: "How capacity finds the limit", bn: "ক্যাপাসিটি কীভাবে সীমা খোঁজে" }, step: 1 },
    { text: { en: "How stress and spike differ", bn: "স্ট্রেস আর স্পাইকের তফাত" }, step: 3 },
    { text: { en: "Why a soak test runs for hours", bn: "সোক টেস্ট কেন কয়েক ঘণ্টা চলে" }, step: 5 },
    { text: { en: "Why volume is about data", bn: "ভলিউম কেন ডেটা নিয়ে" }, step: 6 },
  ],
  recap: {
    en: "Each type asks a different question with a different load shape and duration. A load that passes in 10 minutes can fail after hours. The VU, memory and data numbers are examples.",
    bn: "প্রতিটা টাইপ আলাদা load shape আর সময় দিয়ে আলাদা প্রশ্ন করে। যে load 10 মিনিটে পাস করে, কয়েক ঘণ্টা পরে তা ব্যর্থ হতে পারে। VU, মেমরি আর ডেটার সংখ্যাগুলো নমুনা।",
  },
};
