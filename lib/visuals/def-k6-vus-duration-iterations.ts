import type { VisualDef } from "./defs.ts";

/** The text of the k6 "VUs, duration and iterations" visual. */
export const DEF: VisualDef = {
  id: "k6-vus-duration-iterations",
  title: { en: "VUs, time and sleep make the load", bn: "VU, সময় আর sleep মিলে লোড বানায়" },
  promise: {
    en: "Change the sleep time and watch the iteration count change.",
    bn: "sleep-এর সময় বদলান আর দেখুন ইটারেশনের সংখ্যা বদলে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One VU, one loop", bn: "একটা VU, একটা লুপ" },
      body: {
        en: "A VU is one copy of your script. One run of the default function is one iteration. With one http.get(), one iteration is one request. The default is 1 VU.",
        bn: "VU হলো আপনার script-এর একটা কপি। default function-এর একবার চলা মানে একটা ইটারেশন। একটা http.get() থাকলে একটা ইটারেশন মানে একটা অনুরোধ।",
      },
      changed: [{ kind: "add", text: { en: "1 VU, 1 iteration", bn: "১টা VU, ১টা ইটারেশন" } }],
    },
    {
      title: { en: "Ten VUs at once", bn: "একসাথে দশটা VU" },
      body: {
        en: "The vus option sets how many copies run at the same time. With vus: 10, ten VUs each send a request. That is ten iterations at once.",
        bn: "vus option ঠিক করে একসাথে কতগুলো কপি চলবে। vus: 10 হলে দশটা VU প্রত্যেকে একটা অনুরোধ পাঠায়। মানে একসাথে দশটা ইটারেশন।",
      },
      changed: [{ kind: "change", text: { en: "VUs: 1 to 10", bn: "VU: ১ থেকে 10" } }],
    },
    {
      title: { en: "Loop for the duration", bn: "duration পর্যন্ত লুপ" },
      body: {
        en: "With duration: '10s', each VU loops until the time ends. No pause: a VU sends the next request at once. The page's math: 10 / 0.00326 x 10 is about 30,674. Its real run gave 30,451.",
        bn: "duration: '10s' দিলে প্রতিটা VU সময় শেষ না হওয়া পর্যন্ত লুপে চলে। কোনো বিরতি নেই: VU সঙ্গে সঙ্গে পরের অনুরোধ পাঠায়। পেজের হিসাব: 10 / 0.00326 x 10 প্রায় 30,674। আসল run-এ হয়েছিল 30,451।",
      },
      changed: [{ kind: "add", text: { en: "duration 10 s, no sleep", bn: "duration 10 s, বিরতি নেই" } }, { kind: "add", text: { en: "About 30,674 iterations", bn: "প্রায় 30,674 ইটারেশন" } }],
    },
    {
      title: { en: "Fix the iterations", bn: "ইটারেশন ঠিক করুন" },
      body: {
        en: "With iterations: 1000, the work is fixed and the time varies. 10 VUs share the 1000 runs. At 4.12 ms each, they need about 0.41 s. The default maxDuration is 10 minutes.",
        bn: "iterations: 1000 দিলে কাজ নির্দিষ্ট, সময় বদলায়। ১০টা VU ১০০০ বার ভাগ করে চালায়। প্রতিটায় 4.12 ms হলে লাগে প্রায় 0.41 s। default maxDuration হলো ১০ মিনিট।",
      },
      changed: [{ kind: "change", text: { en: "Fixed work: 1000 iterations", bn: "নির্দিষ্ট কাজ: 1000 ইটারেশন" } }, { kind: "add", text: { en: "Time to finish: 0.41 s", bn: "শেষ হতে: 0.41 s" } }],
    },
    {
      title: { en: "Add sleep(1)", bn: "sleep(1) যোগ করুন" },
      body: {
        en: "A real person pauses to read, then clicks. sleep(1) makes the VU wait 1 second. Now one iteration is the request plus the sleep, a little over 1 s. 10 VUs in 10 s make a little under 100.",
        bn: "আসল মানুষ পড়ার জন্য থামে, তারপর click করে। sleep(1) VU-কে ১ সেকেন্ড অপেক্ষা করায়। এখন একটা ইটারেশন হলো অনুরোধ আর sleep-এর যোগফল, ১ s-এর একটু বেশি। ১০ s-এ ১০টা VU-তে ১০০-র একটু কম।",
      },
      changed: [{ kind: "add", text: { en: "sleep(1): 99 iterations", bn: "sleep(1): 99 ইটারেশন" } }, { kind: "change", text: { en: "30,674 down to 99", bn: "30,674 থেকে কমে 99" } }],
    },
    {
      title: { en: "Slow server, fewer loops", bn: "ধীর সার্ভার, কম লুপ" },
      body: {
        en: "A VU starts its next iteration only when the last one ends. So a slow server gives longer iterations and fewer of them. Here the server takes 100 ms (example numbers).",
        bn: "VU-র পরের ইটারেশন শুরু হয় শুধু আগেরটা শেষ হলে। তাই ধীর সার্ভারে ইটারেশন লম্বা হয় আর সংখ্যায় কমে। এখানে সার্ভার নেয় 100 ms (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Request: 3.26 ms to 100 ms", bn: "অনুরোধ: 3.26 ms থেকে 100 ms" } }, { kind: "change", text: { en: "Fewer iterations", bn: "ইটারেশন কম" } }],
    },
    {
      title: { en: "Try the formula", bn: "সূত্রটা চালিয়ে দেখুন" },
      body: {
        en: "Iterations = VUs x duration / iteration time. Iteration time = request + sleep. Move the sleep slider and check it. Choose the sleep from how long your real users wait.",
        bn: "ইটারেশন = VU x duration / ইটারেশনের সময়। ইটারেশনের সময় = অনুরোধ + sleep। sleep স্লাইডার নাড়িয়ে মিলিয়ে দেখুন। আসল ব্যবহারকারী কতক্ষণ অপেক্ষা করে, সেখান থেকে sleep ঠিক করুন।",
      },
      changed: [{ kind: "add", text: { en: "Slider: sleep 0 to 2 s", bn: "স্লাইডার: sleep 0 থেকে 2 s" } }],
    },
  ],
  learn: [
    { text: { en: "What a VU and an iteration are", bn: "VU আর ইটারেশন কী" }, step: 1 },
    { text: { en: "How duration sets the loop time", bn: "duration কীভাবে লুপের সময় ঠিক করে" }, step: 2 },
    { text: { en: "How iterations fixes the work", bn: "iterations কীভাবে কাজ নির্দিষ্ট করে" }, step: 3 },
    { text: { en: "Why sleep() changes the count", bn: "sleep() কেন সংখ্যা বদলায়" }, step: 4 },
    { text: { en: "Why a slow server gives fewer iterations", bn: "ধীর সার্ভারে কেন ইটারেশন কম" }, step: 5 },
  ],
  recap: {
    en: "Iterations = VUs x duration / (request + sleep). With no sleep, 10 VUs make thousands of iterations in 10 s. With sleep(1), a little under 100. The slow server and slider values are example numbers.",
    bn: "ইটারেশন = VU x duration / (অনুরোধ + sleep)। sleep ছাড়া ১০টা VU ১০ s-এ হাজার হাজার ইটারেশন করে। sleep(1) দিলে ১০০-র একটু কম। ধীর সার্ভার ও স্লাইডারের মান উদাহরণ সংখ্যা।",
  },
};
