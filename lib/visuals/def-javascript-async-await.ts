import type { VisualDef } from "./defs.ts";

/** The text of the async/await visual. Status codes 200 and 500 are example numbers. */
export const DEF: VisualDef = {
  id: "javascript-async-await",
  title: { en: "await pauses, then continues", bn: "await থামায়, তারপর এগোয়" },
  promise: {
    en: "Follow one async call: the promise is pending, then fulfilled or rejected. Then forget await and see what the test holds.",
    bn: "একটা async কল অনুসরণ করুন: promise প্রথমে pending, তারপর fulfilled বা rejected। তারপর await বাদ দিন আর দেখুন টেস্টের হাতে কী থাকে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Call async function", bn: "async ফাংশন ডাকুন" },
      body: {
        en: "The test calls getEcho('sdet'). An async function always returns a promise.",
        bn: "টেস্ট getEcho('sdet') ডাকে। async ফাংশন সবসময় একটা promise ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Call: getEcho('sdet')", bn: "কল: getEcho('sdet')" } }],
    },
    {
      title: { en: "Promise starts pending", bn: "promise শুরুতে pending" },
      body: {
        en: "The try block runs first and calls fetch. The promise is pending: no result yet. If the test has no await, it holds a promise right now.",
        bn: "প্রথমে try ব্লক চলে আর fetch ডাকে। promise তখন pending: এখনো ফল নেই। টেস্টে await না থাকলে সে এখনই একটা promise-ই হাতে পায়।",
      },
      changed: [{ kind: "add", text: { en: "promise: pending", bn: "প্রমিস: pending" } }, { kind: "add", text: { en: "try block runs", bn: "try ব্লক চলে" } }],
    },
    {
      title: { en: "await suspends", bn: "await থামিয়ে দেয়" },
      body: {
        en: "await suspends the function until the promise is fulfilled or rejected. With await, the test waits too.",
        bn: "promise fulfilled বা rejected না হওয়া পর্যন্ত await ফাংশনটাকে থামিয়ে রাখে। await থাকলে টেস্টও অপেক্ষা করে।",
      },
      changed: [{ kind: "change", text: { en: "Function paused at await", bn: "await-এ ফাংশন থেমে আছে" } }],
    },
    {
      title: { en: "API replies", bn: "API উত্তর দেয়" },
      body: {
        en: "The API answers. If the reply is OK, the code goes on. If not, it throws an error. Use the switch to try both. Status codes are example numbers.",
        bn: "API উত্তর দেয়। উত্তর OK হলে কোড এগোয়। না হলে সে error throw করে। সুইচ দিয়ে দুটোই দেখুন। স্ট্যাটাস কোড নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Reply: 200 or 500", bn: "উত্তর: 200 বা 500" } }],
    },
    {
      title: { en: "Value or catch", bn: "মান বা catch" },
      body: {
        en: "OK: getEcho returns sdet and the promise is fulfilled. Error: the catch block runs, logs, and throws again, so the promise is rejected.",
        bn: "OK হলে getEcho sdet ফেরত দেয়, promise fulfilled হয়। error হলে catch ব্লক চলে, লগ করে আবার throw করে, তাই promise rejected।",
      },
      changed: [{ kind: "change", text: { en: "promise: fulfilled or rejected", bn: "প্রমিস: fulfilled বা rejected" } }, { kind: "add", text: { en: "catch runs only on a throw", bn: "catch চলে শুধু throw হলে" } }],
    },
    {
      title: { en: "finally always runs", bn: "finally সবসময় চলে" },
      body: {
        en: "A finally block always runs before the statement ends, after try or after catch. The page's script has none; add one for clean-up.",
        bn: "statement শেষ হওয়ার আগে finally ব্লক সবসময় চলে, try বা catch-এর পরে। পেজের স্ক্রিপ্টে নেই; পরিষ্কারের কাজে একটা যোগ করুন।",
      },
      changed: [{ kind: "add", text: { en: "finally block runs", bn: "finally ব্লক চলে" } }],
    },
    {
      title: { en: "Forget await", bn: "await ভুলে গেলে" },
      body: {
        en: "Without await the test holds the promise itself, not sdet. Switch await to missing and compare. To get the value, await the promise.",
        bn: "await ছাড়া টেস্টের হাতে থাকে promise নিজেই, sdet নয়। await বাদ দিয়ে তুলনা করুন। মান পেতে promise-টা await করুন।",
      },
      changed: [{ kind: "change", text: { en: "Test holds: a Promise", bn: "টেস্টের হাতে: একটা Promise" } }],
    },
  ],
  learn: [
    { text: { en: "An async function returns a promise", bn: "async ফাংশন একটা promise ফেরত দেয়" }, step: 0 },
    { text: { en: "A promise starts pending", bn: "promise শুরুতে pending থাকে" }, step: 1 },
    { text: { en: "What await waits for", bn: "await কীসের জন্য অপেক্ষা করে" }, step: 2 },
    { text: { en: "When catch and finally run", bn: "catch আর finally কখন চলে" }, step: 5 },
    { text: { en: "Why a missing await gives a promise", bn: "await বাদ গেলে কেন promise মেলে" }, step: 6 },
  ],
  recap: {
    en: "await gives the fulfilled value, or throws if the promise is rejected. Without await, the test holds the promise itself. The status codes are example numbers.",
    bn: "await fulfilled মান দেয়, আর promise rejected হলে throw করে। await ছাড়া টেস্টের হাতে থাকে promise নিজেই। স্ট্যাটাস কোডগুলো নমুনা সংখ্যা।",
  },
};
