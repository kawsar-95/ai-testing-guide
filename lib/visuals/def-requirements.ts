import type { VisualDef } from "./defs.ts";

/** The text of the requirements visual. The 2,000 / 3 s / 95% numbers are the page's; the load-test counts are example numbers. */
export const DEF: VisualDef = {
  id: "requirements",
  title: { en: "From a feature to a testable target", bn: "ফিচার থেকে পরীক্ষাযোগ্য লক্ষ্য" },
  promise: {
    en: "Turn “students can watch videos” into numbers a test can pass or fail, then move the slider.",
    bn: "“শিক্ষার্থীরা ভিডিও দেখতে পারবে”-কে এমন সংখ্যায় বদলান যা টেস্ট পাস বা ফেল করতে পারে, তারপর স্লাইডার সরান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Feature only", bn: "শুধু ফিচার" },
      body: {
        en: "“Students can watch course videos” is a functional requirement. It says what the system does, but it gives no number for how well.",
        bn: "“শিক্ষার্থীরা কোর্সের ভিডিও দেখতে পারবে” একটা functional requirement। এটা বলে সিস্টেম কী করে, কিন্তু কতটা ভালো করবে তার কোনো সংখ্যা দেয় না।",
      },
      changed: [{ kind: "add", text: { en: "Functional requirement, no numbers", bn: "functional requirement, সংখ্যা নেই" } }],
    },
    {
      title: { en: "Ask: how many", bn: "প্রশ্ন: কতজন" },
      body: {
        en: "The team asks how many students will watch at the same time. The page's example answer: on admission day, 2,000 students.",
        bn: "টিম জিজ্ঞেস করে একই সময়ে কতজন শিক্ষার্থী দেখবে। পেজের উদাহরণে উত্তর: ভর্তির দিনে 2,000 জন।",
      },
      changed: [{ kind: "add", text: { en: "2,000 students at once", bn: "একসাথে 2,000 শিক্ষার্থী" } }],
    },
    {
      title: { en: "Ask: how fast", bn: "প্রশ্ন: কত দ্রুত" },
      body: {
        en: "Next: how fast must a video start to play? The example target: for 95% of plays, the video starts in less than 3 seconds.",
        bn: "এরপর: ভিডিও কত দ্রুত চালু হতে হবে? উদাহরণের লক্ষ্য: 95% প্লে-তে ভিডিও 3 সেকেন্ডের কম সময়ে শুরু হবে।",
      },
      changed: [{ kind: "add", text: { en: "Under 3 s for 95% of plays", bn: "95% প্লে-তে 3 s-এর কম" } }],
    },
    {
      title: { en: "Ask: who may open", bn: "প্রশ্ন: কে খুলবে" },
      body: {
        en: "Security counts too. The example says: only enrolled students can open a video link. A tester can check this as well.",
        bn: "নিরাপত্তাও গুরুত্বপূর্ণ। উদাহরণে আছে: শুধু ভর্তি হওয়া শিক্ষার্থীরা ভিডিও লিংক খুলতে পারবে। টেস্টার এটাও যাচাই করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Only enrolled students", bn: "শুধু ভর্তি হওয়া শিক্ষার্থী" } }],
    },
    {
      title: { en: "Target is measurable", bn: "লক্ষ্য মাপা যায়" },
      body: {
        en: "Now the requirement has numbers: 2,000 at once, under 3 seconds, 95% of plays. A good non-functional requirement has a number.",
        bn: "এখন requirement-এ সংখ্যা আছে: একসাথে 2,000, 3 সেকেন্ডের কম, 95% প্লে। ভালো non-functional requirement-এ একটা সংখ্যা থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Feature became a target", bn: "ফিচার লক্ষ্য হয়ে গেল" } }],
    },
    {
      title: { en: "Load test checks it", bn: "লোড টেস্ট যাচাই করে" },
      body: {
        en: "Run a load test at 2,000 users and count plays under 3 s. Move the slider: the verdict flips at 95%. Example numbers: 2,000 plays.",
        bn: "2,000 ইউজার দিয়ে লোড টেস্ট চালান আর 3 s-এর কম প্লে গুনুন। স্লাইডার সরান: 95%-এ রায় বদলায়। উদাহরণ সংখ্যা: 2,000 প্লে।",
      },
      changed: [{ kind: "add", text: { en: "Load test with PASS or FAIL", bn: "লোড টেস্ট, পাস বা ফেল" } }],
    },
    {
      title: { en: "Break it: vague", bn: "ভাঙুন: অস্পষ্ট" },
      body: {
        en: "Swap the target for “as fast as possible”. No number, so no test can pass or fail. Nobody can say if a release passes.",
        bn: "লক্ষ্যটা বদলে “যত দ্রুত সম্ভব” করুন। কোনো সংখ্যা নেই, তাই কোনো টেস্ট পাস বা ফেল করতে পারে না। রিলিজ পাস করল কি না, কেউ বলতে পারে না।",
      },
      changed: [{ kind: "change", text: { en: "Target: “as fast as possible”", bn: "লক্ষ্য: “যত দ্রুত সম্ভব”" } }, { kind: "change", text: { en: "Verdict: cannot say", bn: "রায়: বলা যায় না" } }],
    },
  ],
  learn: [
    { text: { en: "Functional and non-functional differ", bn: "functional আর non-functional আলাদা" }, step: 0 },
    { text: { en: "Questions that add numbers", bn: "যে প্রশ্নে সংখ্যা আসে" }, step: 3 },
    { text: { en: "A good target has a number", bn: "ভালো লক্ষ্যে সংখ্যা থাকে" }, step: 4 },
    { text: { en: "A load test gives PASS or FAIL", bn: "লোড টেস্ট পাস বা ফেল দেয়" }, step: 5 },
    { text: { en: "Vague words cannot be tested", bn: "অস্পষ্ট কথা টেস্ট করা যায় না" }, step: 6 },
  ],
  recap: {
    en: "Ask how many, how fast and who, then write a target with numbers. A load test turns it into PASS or FAIL. “As fast as possible” gives no verdict.",
    bn: "কতজন, কত দ্রুত আর কে, তা জিজ্ঞেস করে সংখ্যাসহ লক্ষ্য লিখুন। লোড টেস্ট সেটাকে পাস বা ফেলে বদলায়। “যত দ্রুত সম্ভব” কোনো রায় দেয় না।",
  },
};
