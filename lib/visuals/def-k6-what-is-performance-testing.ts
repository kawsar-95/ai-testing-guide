import type { VisualDef } from "./defs.ts";

/** The text of the "what is performance testing" visual. The numbers are example numbers. */
export const DEF: VisualDef = {
  id: "k6-what-is-performance-testing",
  title: { en: "Works for one, fails for a thousand", bn: "একজনের জন্য চলে, হাজারজনের জন্য ভাঙে" },
  promise: {
    en: "Add users to a shop and watch response time, errors and throughput change at the bottleneck.",
    bn: "একটা শপে ব্যবহারকারী বাড়ান আর দেখুন bottleneck-এ রেসপন্স টাইম, এরর ও থ্রুপুট কীভাবে বদলায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One user, it works", bn: "একজন ব্যবহারকারী, চলে" },
      body: {
        en: "One user opens the shop. The page is fast and every functional check passes. A functional test asks: does it work? Here the answer is yes. All numbers here are example numbers.",
        bn: "একজন ব্যবহারকারী শপ খোলে। পেজ দ্রুত আসে আর সব functional check পাস করে। functional test জিজ্ঞেস করে: এটা কি কাজ করছে? এখানে উত্তর হ্যাঁ। সব সংখ্যা নমুনা।",
      },
      changed: [
        { kind: "add", text: { en: "1 user, 200 ms", bn: "1 ব্যবহারকারী, 200 ms" } },
        { kind: "add", text: { en: "Functional check passes", bn: "functional check পাস" } },
      ],
    },
    {
      title: { en: "Ten users, still fine", bn: "দশজন, এখনও ঠিক" },
      body: {
        en: "Ten users arrive together. The shop is far from its limit, so response time stays the same and no request fails. The example capacity is 300 requests a second.",
        bn: "দশজন ব্যবহারকারী একসঙ্গে আসে। শপ তার সীমা থেকে অনেক দূরে, তাই রেসপন্স টাইম একই থাকে আর কোনো অনুরোধ ব্যর্থ হয় না। নমুনা ক্ষমতা প্রতি সেকেন্ডে 300 অনুরোধ।",
      },
      changed: [{ kind: "change", text: { en: "10 users, same 200 ms", bn: "10 ব্যবহারকারী, একই 200 ms" } }],
    },
    {
      title: { en: "Measure three things", bn: "তিনটা জিনিস মাপুন" },
      body: {
        en: "A performance test collects numbers. Three bars show them: response time (http_req_duration), throughput (http_reqs) and error rate (http_req_failed). CPU and memory need a monitoring tool, not k6.",
        bn: "performance test কিছু সংখ্যা সংগ্রহ করে। তিনটা বার তা দেখায়: রেসপন্স টাইম (http_req_duration), থ্রুপুট (http_reqs) ও এরর রেট (http_req_failed)। CPU ও মেমরির জন্য monitoring tool লাগে, k6 নয়।",
      },
      changed: [
        { kind: "add", text: { en: "Three metric bars", bn: "তিনটা মেট্রিক বার" } },
        { kind: "change", text: { en: "200 users: still fast", bn: "200 ব্যবহারকারী: এখনও দ্রুত" } },
      ],
    },
    {
      title: { en: "Reach the bottleneck", bn: "bottleneck-এ পৌঁছান" },
      body: {
        en: "At 300 users the shop is full. This component is the bottleneck: it will miss its performance requirement if more users come. Throughput is at its top. Example numbers.",
        bn: "300 ব্যবহারকারীতে শপ ভরে যায়। এই component-ই bottleneck: আরও ব্যবহারকারী এলে সে তার performance requirement পূরণ করতে পারবে না। থ্রুপুট সর্বোচ্চে। নমুনা সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Bottleneck: shop is full", bn: "bottleneck: শপ ভরে গেছে" } },
        { kind: "change", text: { en: "Throughput at its top", bn: "থ্রুপুট সর্বোচ্চে" } },
      ],
    },
    {
      title: { en: "Past the capacity", bn: "ক্ষমতা পার হলে" },
      body: {
        en: "Users keep coming, but the shop cannot serve more. Throughput stays flat, response time grows, and requests start to fail. Move the slider to see where each line bends.",
        bn: "ব্যবহারকারী আসতেই থাকে, কিন্তু শপ আর বেশি সামলাতে পারে না। থ্রুপুট সমান থাকে, রেসপন্স টাইম বাড়ে, আর অনুরোধ ব্যর্থ হতে শুরু করে। স্লাইডার সরিয়ে দেখুন।",
      },
      changed: [
        { kind: "change", text: { en: "Response time and errors rise", bn: "রেসপন্স টাইম ও এরর বাড়ে" } },
        { kind: "change", text: { en: "Throughput stays flat", bn: "থ্রুপুট সমান থাকে" } },
      ],
    },
    {
      title: { en: "Customers leave", bn: "গ্রাহকরা চলে যায়" },
      body: {
        en: "The tutorial's view: a feature can pass every functional test and still fail in production. When the shop is slow or broken, customers leave. At 1000 users most requests fail.",
        bn: "এই টিউটোরিয়ালের মত: একটা feature সব functional test পাস করেও production-এ ব্যর্থ হতে পারে। শপ ধীর বা ভাঙা হলে গ্রাহক চলে যায়। 1000 ব্যবহারকারীতে বেশিরভাগ অনুরোধ ব্যর্থ।",
      },
      changed: [
        { kind: "add", text: { en: "Customers leave", bn: "গ্রাহকরা চলে যায়" } },
        { kind: "change", text: { en: "1000 users, 70% errors", bn: "1000 ব্যবহারকারী, 70% এরর" } },
      ],
    },
    {
      title: { en: "Find it first", bn: "আগে খুঁজে নিন" },
      body: {
        en: "A good test sets what acceptable means before the run. Thresholds keep the system within its SLOs. Example SLO: 500 ms and 1% errors. The shop fails it here, so you find the bottleneck before users do.",
        bn: "ভালো test রান করার আগেই ঠিক করে \"গ্রহণযোগ্য\" মানে কী। threshold সিস্টেমকে SLO-র মধ্যে রাখে। নমুনা SLO: 500 ms ও 1% এরর। এখানে শপ ব্যর্থ, তাই ব্যবহারকারীর আগেই bottleneck ধরা পড়ে।",
      },
      changed: [
        { kind: "add", text: { en: "SLO line at 500 ms", bn: "500 ms-এ SLO রেখা" } },
        { kind: "add", text: { en: "Test result: SLO fails", bn: "test ফল: SLO ব্যর্থ" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What a functional test misses", bn: "functional test কী ধরতে পারে না" }, step: 0 },
    { text: { en: "The three metrics k6 reports", bn: "k6 কোন তিনটা মেট্রিক দেখায়" }, step: 2 },
    { text: { en: "What a bottleneck is", bn: "bottleneck কী" }, step: 3 },
    { text: { en: "Why throughput stays flat past the limit", bn: "সীমার পরে থ্রুপুট কেন সমান থাকে" }, step: 4 },
    { text: { en: "Why test before users arrive", bn: "ব্যবহারকারী আসার আগে কেন test" }, step: 6 },
  ],
  recap: {
    en: "A shop can work for one user and fail for a thousand. Response time, throughput and error rate show where the bottleneck is. The numbers here are examples, not measured.",
    bn: "একটা শপ একজনের জন্য চলে আর হাজারজনের জন্য ভাঙতে পারে। রেসপন্স টাইম, থ্রুপুট ও এরর রেট দেখায় bottleneck কোথায়। এখানকার সংখ্যা নমুনা, মাপা নয়।",
  },
};
