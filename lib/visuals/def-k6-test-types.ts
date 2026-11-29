import type { VisualDef } from "./defs.ts";

/** The text of the k6 test types visual. All numbers are example numbers from the page. */
export const DEF: VisualDef = {
  id: "k6-test-types",
  title: { en: "Six load shapes, one script", bn: "ছয়টা লোড শেপ, একটাই স্ক্রিপ্ট" },
  promise: {
    en: "Pick a test type and see its VU curve over time: smoke, load, stress, spike, soak and breakpoint.",
    bn: "একটা টেস্ট টাইপ বাছুন আর সময়ের সাথে তার VU কার্ভ দেখুন: smoke, load, stress, spike, soak ও breakpoint।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Smoke: a few VUs", bn: "Smoke: কয়েকটা VU" },
      body: {
        en: "A smoke test is a flat line at a very low level: 3 VUs for 10 s. It checks that the script works and gives baseline numbers. All numbers are example numbers.",
        bn: "smoke test হলো খুব নিচে একটা সমান রেখা: 10 s ধরে 3 VU। এটা দেখে স্ক্রিপ্ট কাজ করে কি না, আর baseline সংখ্যা দেয়। সব সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Flat line: 3 VUs, 10 s", bn: "সমান রেখা: 3 VU, 10 s" } }],
    },
    {
      title: { en: "Load: ramp, plateau", bn: "Load: ramp ও plateau" },
      body: {
        en: "The average-load test ramps up, holds a long plateau at the typical load, then ramps down. Example numbers: 5 min up, 30 min at 100 VUs, 5 min down.",
        bn: "average-load test ramp up করে, সাধারণ load-এ লম্বা plateau ধরে রাখে, তারপর ramp down করে। উদাহরণ: ৫ মিনিট ওঠা, 100 VU-তে ৩০ মিনিট, ৫ মিনিট নামা।",
      },
      changed: [{ kind: "change", text: { en: "Curve: up, plateau, down", bn: "কার্ভ: ওঠা, plateau, নামা" } }, { kind: "add", text: { en: "Server stays fine", bn: "সার্ভার ঠিক থাকে" } }],
    },
    {
      title: { en: "Stress: heavier", bn: "Stress: আরও ভারী" },
      body: {
        en: "A stress test has the same shape, but the load is higher and the ramp-up is longer. Example numbers: 200 VUs, 10 min up. The server starts to feel it.",
        bn: "stress test-এর shape একই, তবে load বেশি আর ramp-up লম্বা। উদাহরণ: 200 VU, ১০ মিনিট ওঠা। সার্ভার চাপ টের পেতে শুরু করে।",
      },
      changed: [{ kind: "change", text: { en: "Plateau 200 VUs", bn: "plateau-তে 200 VU" } }, { kind: "change", text: { en: "Server is strained", bn: "সার্ভারে চাপ পড়ে" } }],
    },
    {
      title: { en: "Spike: sudden rush", bn: "Spike: হঠাৎ চাপ" },
      body: {
        en: "A spike test ramps up very fast to a very high load, with no plateau, then drops fast. The page example: 2000 VUs in 2 min, then 1 min down. Here the server fails.",
        bn: "spike test খুব দ্রুত ramp up হয়ে খুব উঁচু load-এ ওঠে, plateau ছাড়াই, তারপর দ্রুত নামে। পেজের উদাহরণ: ২ মিনিটে 2000 VU, তারপর ১ মিনিটে নামা। এখানে সার্ভার ব্যর্থ হয়।",
      },
      changed: [{ kind: "change", text: { en: "Sharp peak, no plateau", bn: "তীক্ষ্ণ চূড়া, plateau নেই" } }, { kind: "change", text: { en: "Server fails above capacity", bn: "ক্ষমতার ওপরে সার্ভার ব্যর্থ" } }],
    },
    {
      title: { en: "Soak: very long", bn: "Soak: অনেক লম্বা" },
      body: {
        en: "A soak test is the average-load shape with a plateau of hours. The page example holds 100 VUs for 8 h. It finds leaks and slow decay that show only after long use.",
        bn: "soak test হলো average-load shape, তবে plateau কয়েক ঘণ্টার। পেজের উদাহরণে 100 VU ৮ ঘণ্টা ধরে থাকে। এটা লিক আর ধীর অবনতি ধরে, যা শুধু দীর্ঘ ব্যবহারের পরে দেখা যায়।",
      },
      changed: [{ kind: "change", text: { en: "Plateau: 8 h", bn: "plateau: ৮ ঘণ্টা" } }, { kind: "add", text: { en: "Slow decay shows late", bn: "ধীর অবনতি দেরিতে দেখা যায়" } }],
    },
    {
      title: { en: "Breakpoint: ramp to failure", bn: "Breakpoint: ব্যর্থতা পর্যন্ত" },
      body: {
        en: "A breakpoint test raises the load slowly to an unrealistic level, with no plateau. It stops when a threshold fails: you found a limit. The stop point here is an example.",
        bn: "breakpoint test ধীরে ধীরে load বাড়ায় অবাস্তব উঁচুতে, plateau ছাড়াই। threshold ফেল করলে সে থামে: আপনি একটা সীমা পেয়েছেন। এখানকার থামার জায়গা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Threshold aborts the test", bn: "threshold টেস্ট থামায়" } }, { kind: "change", text: { en: "Unit: iterations/s", bn: "একক: iterations/s" } }],
    },
    {
      title: { en: "Only options change", bn: "শুধু options বদলায়" },
      body: {
        en: "All six shapes use the same request code: one GET and a check. Only options changes. Keep the shape simple: ramp up, plateau, ramp down. Now pick any type below.",
        bn: "ছয়টা shape-ই একই request কোড ব্যবহার করে: একটা GET আর একটা check। শুধু options বদলায়। shape সহজ রাখুন: ramp up, plateau, ramp down। এবার নিচে যেকোনো টাইপ বাছুন।",
      },
      changed: [{ kind: "add", text: { en: "All six shapes side by side", bn: "ছয়টা shape পাশাপাশি" } }, { kind: "change", text: { en: "Same code, new options", bn: "একই কোড, নতুন options" } }],
    },
  ],
  learn: [
    { text: { en: "The load shape of each of the six types", bn: "ছয় টাইপের প্রতিটার load shape" }, step: 5 },
    { text: { en: "Why smoke comes first", bn: "কেন smoke সবার আগে" }, step: 0 },
    { text: { en: "How stress and spike differ", bn: "stress আর spike-এর পার্থক্য" }, step: 3 },
    { text: { en: "Why a breakpoint test stops early", bn: "breakpoint test কেন আগে থামে" }, step: 5 },
    { text: { en: "Only options change between types", bn: "টাইপ বদলালে শুধু options বদলায়" }, step: 6 },
  ],
  recap: {
    en: "Six test types are one request script with six different options. The shape and the length decide what you find. All numbers here are examples, so use numbers from your own system.",
    bn: "ছয়টা টেস্ট টাইপ মানে একটাই request স্ক্রিপ্ট আর ছয় রকম options। shape আর সময় ঠিক করে আপনি কী খুঁজে পাবেন। এখানকার সব সংখ্যা উদাহরণ, তাই নিজের সিস্টেমের সংখ্যা ব্যবহার করুন।",
  },
};
