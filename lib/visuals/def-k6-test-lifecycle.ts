import type { VisualDef } from "./defs.ts";

/** The text of the k6 test-lifecycle visual. */
export const DEF: VisualDef = {
  id: "k6-test-lifecycle",
  title: { en: "Init, setup, VU code, teardown", bn: "init, setup, VU কোড, teardown" },
  promise: {
    en: "See how often each stage runs and how setup data fans out to every VU.",
    bn: "দেখুন প্রতিটা stage কতবার চলে আর setup-এর ডেটা কীভাবে প্রতিটা VU-র কাছে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Init runs per VU", bn: "প্রতি VU-তে init" },
      body: {
        en: "Init code is the code outside every lifecycle function. It runs first, once for each VU. Move the slider: the init count follows the number of VUs.",
        bn: "init কোড হলো প্রতিটা lifecycle function-এর বাইরের কোড। সে আগে চলে, প্রতিটা VU-র জন্য একবার। স্লাইডার সরান: init-এর সংখ্যা VU-র সংখ্যা অনুসরণ করে।",
      },
      changed: [{ kind: "add", text: { en: "Init runs once for each VU", bn: "প্রতি VU-র জন্য একবার init" } }],
    },
    {
      title: { en: "Setup runs once", bn: "setup একবার চলে" },
      body: {
        en: "Setup runs after init and before the VU stage. It runs once for the whole test, however many VUs there are. Here it logs in and gets a token. In the page's run it sent 2 requests.",
        bn: "setup চলে init-এর পরে, VU ধাপের আগে। কতগুলো VU আছে তা যা-ই হোক, পুরো টেস্টে সে একবারই চলে। এখানে সে লগইন করে token নেয়। পেজের রানে সে 2টা অনুরোধ পাঠিয়েছিল।",
      },
      changed: [{ kind: "add", text: { en: "Setup: once, gets a token", bn: "setup: একবার, token নেয়" } }],
    },
    {
      title: { en: "Data is copied", bn: "ডেটা কপি হয়" },
      body: {
        en: "Setup returns data (JSON only). Each VU gets its own copy, and teardown gets a copy too. The data flows one way. Copies: one for each VU, plus one for teardown.",
        bn: "setup ডেটা return করে (শুধু JSON)। প্রতিটা VU নিজের একটা কপি পায়, teardown-ও একটা কপি পায়। ডেটা একদিকেই যায়। কপি: প্রতি VU-র জন্য একটা, আর teardown-এর জন্য একটা।",
      },
      changed: [{ kind: "add", text: { en: "A copy for each VU and teardown", bn: "প্রতি VU ও teardown-এর কপি" } }],
    },
    {
      title: { en: "VU code loops", bn: "VU কোড লুপে চলে" },
      body: {
        en: "A VU runs the VU code from start to end, then starts it again. It runs once for each iteration. Example numbers: each VU runs 3 iterations, so the total is VUs × 3.",
        bn: "একটা VU শুরু থেকে শেষ পর্যন্ত VU কোড চালায়, তারপর আবার শুরু করে। প্রতিটা iteration-এ একবার চলে। উদাহরণের সংখ্যা: প্রতিটা VU 3টা iteration চালায়, মোট হয় VU × 3।",
      },
      changed: [{ kind: "add", text: { en: "VU code runs per iteration", bn: "প্রতি iteration-এ VU কোড" } }, { kind: "change", text: { en: "Example: 3 iterations each", bn: "উদাহরণ: প্রতিটায় 3 iteration" } }],
    },
    {
      title: { en: "The VUs stop", bn: "VU থামে" },
      body: {
        en: "The loop ends and the VU stage is over. Nothing is sent back: a VU can change its own copy of the data, but no other VU, and not teardown, will see the change.",
        bn: "লুপ শেষ হয়, VU ধাপও শেষ। কেউ কিছু ফেরত পাঠায় না: একটা VU নিজের কপি বদলাতে পারে, কিন্তু অন্য কোনো VU বা teardown সেই বদল দেখে না।",
      },
      changed: [{ kind: "change", text: { en: "VU stage over, nothing sent back", bn: "VU ধাপ শেষ, কিছু ফেরত যায় না" } }],
    },
    {
      title: { en: "Teardown runs once", bn: "teardown একবার চলে" },
      body: {
        en: "Teardown runs once, after the VU stage, with its copy of the original data. Like setup, it can use the full k6 API. It is a good place for a short log line, not for printing the token.",
        bn: "teardown VU ধাপের পরে একবার চলে, মূল ডেটার নিজের কপি নিয়ে। setup-এর মতো সে পুরো k6 API ব্যবহার করতে পারে। ছোট লগ লেখার জন্য ভালো জায়গা, token প্রিন্টের জন্য নয়।",
      },
      changed: [{ kind: "add", text: { en: "Teardown: once, gets data", bn: "teardown: একবার, ডেটা পায়" } }],
    },
    {
      title: { en: "Break it: setup throws", bn: "ভাঙুন: setup error দেয়" },
      body: {
        en: "If the login fails, setup throws an error. Setup then ends abnormally. k6 does not call teardown, and no data is passed on. Teardown runs 0 times.",
        bn: "লগইন ব্যর্থ হলে setup error throw করে। setup তখন অস্বাভাবিকভাবে শেষ হয়। k6 teardown চালায় না, আর কোনো ডেটা পাঠানো হয় না। teardown চলে 0 বার।",
      },
      changed: [{ kind: "change", text: { en: "Setup threw: teardown skipped", bn: "setup ব্যর্থ: teardown বাদ" } }],
    },
    {
      title: { en: "Setup over 60 s", bn: "setup 60 s ছাড়ালে" },
      body: {
        en: "Setup must finish within setupTimeout. The default is 60 seconds. If setup takes longer, the test fails before any VU starts. So the VU code runs 0 times.",
        bn: "setup-কে setupTimeout-এর মধ্যে শেষ হতে হবে। ডিফল্ট 60 সেকেন্ড। এর বেশি লাগলে কোনো VU শুরু হওয়ার আগেই টেস্ট ব্যর্থ হয়। তাই VU কোড চলে 0 বার।",
      },
      changed: [{ kind: "add", text: { en: "setupTimeout: 60 s by default", bn: "setupTimeout: ডিফল্ট 60 s" } }, { kind: "change", text: { en: "No VU starts", bn: "কোনো VU শুরু হয় না" } }],
    },
  ],
  learn: [
    { text: { en: "Init runs once for each VU", bn: "init প্রতিটা VU-র জন্য একবার চলে" }, step: 0 },
    { text: { en: "Setup and teardown run once for the whole test", bn: "setup ও teardown পুরো টেস্টে একবার চলে" }, step: 5 },
    { text: { en: "Data flows one way, one copy for each VU", bn: "ডেটা একদিকে যায়, প্রতি VU-র জন্য একটা কপি" }, step: 2 },
    { text: { en: "Setup that throws means no teardown", bn: "setup error দিলে teardown চলে না" }, step: 6 },
    { text: { en: "What setupTimeout does", bn: "setupTimeout কী করে" }, step: 7 },
  ],
  recap: {
    en: "Init runs once for each VU. Setup and teardown run once for the whole test. Data flows one way, as a copy. If setup throws, teardown is skipped. Iteration counts are example numbers.",
    bn: "init প্রতিটা VU-র জন্য একবার চলে। setup ও teardown পুরো টেস্টে একবার। ডেটা একদিকে যায়, কপি হয়ে। setup error দিলে teardown বাদ যায়। iteration-এর সংখ্যা উদাহরণ।",
  },
};
