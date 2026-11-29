import type { VisualDef } from "./defs.ts";

/** The text of the k6 scenarios and executors visual. */
export const DEF: VisualDef = {
  id: "k6-scenarios-and-executors",
  title: { en: "Open versus closed: a slow server", bn: "ওপেন বনাম ক্লোজড: ধীর সার্ভার" },
  promise: {
    en: "Slow the server and see the closed-model load drop while the arrival-rate load keeps coming.",
    bn: "সার্ভার ধীর করুন আর দেখুন closed model-এর লোড কমে যায়, কিন্তু arrival-rate-এর লোড আসতেই থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Scenarios run in parallel", bn: "সিনারিও একসাথে চলে" },
      body: {
        en: "One script holds five scenarios: recharge, sendMoney, withdrawMoney, merchantPayment, utilityPayment. They start together. Here: 50, 20, 10, 10, 10 VUs, the page's smaller version. Each executor sets how its VUs run.",
        bn: "একটা স্ক্রিপ্টে পাঁচটা scenario: recharge, sendMoney, withdrawMoney, merchantPayment, utilityPayment। এরা একসাথে শুরু হয়। এখানে ৫০, ২০, ১০, ১০, ১০ VUs, পেজের ছোট সংস্করণ। executor ঠিক করে VU কীভাবে চলবে।",
      },
      changed: [{ kind: "add", text: { en: "Five scenarios, 100 VUs", bn: "পাঁচটা scenario, 100 VUs" } }],
    },
    {
      title: { en: "Closed: VU waits", bn: "ক্লোজড: VU অপেক্ষা করে" },
      body: {
        en: "In the closed model, a VU starts its next iteration only when the last one ends. One VU and a 1 s response (example number) give 60 iterations a minute.",
        bn: "closed model-এ একটা VU আগের iteration শেষ হলে তবেই পরেরটা শুরু করে। একটা VU আর ১ s সাড়া (উদাহরণ সংখ্যা) হলে মিনিটে 60টা iteration হয়।",
      },
      changed: [{ kind: "add", text: { en: "Closed lane: 1 VU", bn: "ক্লোজড লেন: 1 VU" } }, { kind: "add", text: { en: "Starts 60 a minute", bn: "মিনিটে 60টা শুরু" } }],
    },
    {
      title: { en: "Open: arrivals on a clock", bn: "ওপেন: ঘড়ি ধরে আগমন" },
      body: {
        en: "In the open model, iterations start on their own schedule, whether or not earlier ones have ended. Here, 1 iteration every second: 60 a minute, the same load.",
        bn: "open model-এ iteration নিজের শিডিউলে শুরু হয়, আগেরগুলো শেষ হোক বা না হোক। এখানে প্রতি সেকেন্ডে ১টা iteration: মিনিটে 60টা, একই লোড।",
      },
      changed: [{ kind: "add", text: { en: "Open lane: 1 per second", bn: "ওপেন লেন: প্রতি সেকেন্ডে 1" } }],
    },
    {
      title: { en: "The server slows down", bn: "সার্ভার ধীর হয়" },
      body: {
        en: "The response now takes 6 s, the page's example. Each closed iteration lasts longer, so k6 starts new ones less often: about 10 a minute. The load falls just when the system is stressed.",
        bn: "সাড়া দিতে এখন ৬ s লাগে, পেজের উদাহরণ। closed iteration বেশি সময় নেয়, তাই k6 কম ঘন ঘন নতুন iteration শুরু করে: মিনিটে প্রায় 10টা। সিস্টেম চাপে থাকার সময়েই লোড কমে।",
      },
      changed: [{ kind: "change", text: { en: "Response 1 s to 6 s", bn: "সাড়া 1 s থেকে 6 s" } }, { kind: "change", text: { en: "Closed falls to 10 a minute", bn: "ক্লোজড নেমে মিনিটে 10" } }],
    },
    {
      title: { en: "Open keeps its rate", bn: "ওপেন হার ধরে রাখে" },
      body: {
        en: "The open lane still starts 1 per second. To do that k6 uses more VUs at once: rate times time, here 6 busy of a pool of 20 (the page's maxVUs). Example numbers for the busy count.",
        bn: "open লেন এখনও প্রতি সেকেন্ডে ১টা শুরু করে। এজন্য k6 একসাথে বেশি VU ব্যবহার করে: হার গুণ সময়, এখানে ২০টার পুলের 6টা ব্যস্ত। ব্যস্ত সংখ্যাটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "6 VUs busy of 20", bn: "20টার মধ্যে 6 VUs ব্যস্ত" } }, { kind: "change", text: { en: "Open still 60 a minute", bn: "ওপেন এখনও মিনিটে 60" } }],
    },
    {
      title: { en: "Compare the load", bn: "লোড তুলনা করুন" },
      body: {
        en: "Same slow server: the closed model sends 10 a minute, the open model 60. Closed quietly lowers the load; open does not. Use the slider to try other response times.",
        bn: "একই ধীর সার্ভার: closed model পাঠায় মিনিটে 10টা, open model 60টা। closed চুপচাপ লোড কমায়; open কমায় না। স্লাইডার দিয়ে অন্য সাড়ার সময় দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "Closed 10 against open 60", bn: "ক্লোজড 10, ওপেন 60" } }],
    },
    {
      title: { en: "Run out of VUs", bn: "VU শেষ হয়ে যায়" },
      body: {
        en: "With the arrival-rate executors, k6 drops an iteration when no VU is free, and counts it in dropped_iterations. Example pool of 4 VUs: at 6 s only 40 a minute start, 20 are dropped.",
        bn: "arrival-rate executor-এ কোনো VU খালি না থাকলে k6 iteration বাদ দেয় আর dropped_iterations-এ গোনে। উদাহরণ: ৪টা VU-র পুল, ৬ s-এ মিনিটে 40টা শুরু হয়, 20টা বাদ।",
      },
      changed: [{ kind: "change", text: { en: "Pool shrinks to 4 VUs", bn: "পুল কমে 4 VUs" } }, { kind: "add", text: { en: "dropped_iterations: 20 a minute", bn: "dropped_iterations: মিনিটে 20" } }],
    },
  ],
  learn: [
    { text: { en: "What a scenario and an executor are", bn: "scenario আর executor কী" }, step: 0 },
    { text: { en: "How the closed model waits for each response", bn: "closed model কীভাবে প্রতিটা সাড়ার জন্য অপেক্ষা করে" }, step: 1 },
    { text: { en: "How the open model starts iterations on a clock", bn: "open model কীভাবে ঘড়ি ধরে iteration শুরু করে" }, step: 2 },
    { text: { en: "Why a slow server lowers the closed load only", bn: "ধীর সার্ভার কেন শুধু closed লোড কমায়" }, step: 5 },
    { text: { en: "When k6 drops iterations", bn: "k6 কখন iteration বাদ দেয়" }, step: 6 },
  ],
  recap: {
    en: "Closed: a VU waits, so a slow server lowers the load (1 VU, 6 s: about 10 a minute). Open: arrivals keep their rate (1 a second: 60 a minute) and use more VUs, until none is free and iterations are dropped. Response times and the small pool are example numbers.",
    bn: "closed: VU অপেক্ষা করে, তাই ধীর সার্ভার লোড কমায় (1 VU, ৬ s: মিনিটে প্রায় 10)। open: আগমনের হার ঠিক থাকে (প্রতি সেকেন্ডে 1: মিনিটে 60) আর বেশি VU লাগে, যতক্ষণ না VU শেষ হয়ে iteration বাদ পড়ে। সাড়ার সময় আর ছোট পুল উদাহরণ সংখ্যা।",
  },
};
