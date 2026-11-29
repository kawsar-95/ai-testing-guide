import type { VisualDef } from "./defs.ts";

/** The text of the k6 "reading results" visual. */
export const DEF: VisualDef = {
  id: "k6-reading-results",
  title: { en: "Why the average hides slow requests", bn: "গড় কেন ধীর অনুরোধ লুকিয়ে রাখে" },
  promise: {
    en: "Drag the slow requests and see the average stay calm while p95 and p99 jump.",
    bn: "ধীর অনুরোধ টেনে বাড়ান আর দেখুন গড় শান্ত থাকে, কিন্তু p95 ও p99 লাফিয়ে ওঠে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "100 requests", bn: "১০০টা অনুরোধ" },
      body: {
        en: "The page's example: a page gets 100 requests. 92 take 65 ms and 8 take 3 s. The bars show how many requests took each time.",
        bn: "পেজের উদাহরণ: একটা পেজ ১০০টা অনুরোধ পায়। ৯২টা নেয় 65 ms, ৮টা নেয় 3 s। বারগুলো দেখায় কোন সময়ে কতগুলো অনুরোধ।",
      },
      changed: [{ kind: "add", text: { en: "92 fast bar, 8 slow bar", bn: "৯২টা দ্রুত বার, ৮টা ধীর বার" } }],
    },
    {
      title: { en: "Median and average", bn: "মিডিয়ান আর গড়" },
      body: {
        en: "The median is the middle value: 65 ms. The average is the sum divided by the count: 29 980 ms / 100, about 300 ms.",
        bn: "মিডিয়ান হলো মাঝের মান: 65 ms। গড় হলো যোগফল ÷ সংখ্যা: 29 980 ms / 100, প্রায় 300 ms।",
      },
      changed: [{ kind: "add", text: { en: "Median 65 ms, average 300 ms", bn: "মিডিয়ান 65 ms, গড় 300 ms" } }],
    },
    {
      title: { en: "The average looks fine", bn: "গড় ঠিকই দেখায়" },
      body: {
        en: "An average of 300 ms looks acceptable. It hides that 8 users in 100 wait 3 seconds. Most requests are fast.",
        bn: "300 ms গড় গ্রহণযোগ্য মনে হয়। এটা লুকিয়ে রাখে যে ১০০ জনে ৮ জন ব্যবহারকারী ৩ সেকেন্ড অপেক্ষা করে।",
      },
      changed: [{ kind: "add", text: { en: "Note: 8 users wait 3 s", bn: "নোট: ৮ জন 3 s অপেক্ষায়" } }],
    },
    {
      title: { en: "p95 shows the tail", bn: "p95 লেজ দেখায়" },
      body: {
        en: "p(95) is the value that 95 % of requests are below. With 8 slow requests, p95 is 3 s. The average stayed near 300 ms.",
        bn: "p(95) হলো সেই মান, যার নিচে ৯৫% অনুরোধ থাকে। ৮টা ধীর অনুরোধ থাকলে p95 হয় 3 s। গড় প্রায় 300 ms-ই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "p95 marker: 3000 ms", bn: "p95 মার্কার: 3000 ms" } }],
    },
    {
      title: { en: "p99: the worst users", bn: "p99: সবচেয়ে খারাপ ব্যবহারকারী" },
      body: {
        en: "p(99) shows the slowest 1 % of requests. It is 3 s here too. p(90), p(95) and p(99) show the slow end; max is often one odd event.",
        bn: "p(99) সবচেয়ে ধীর ১% অনুরোধ দেখায়। এখানেও তা 3 s। p(90), p(95) আর p(99) ধীর প্রান্ত দেখায়; max প্রায়ই একটা আলাদা ঘটনা।",
      },
      changed: [{ kind: "add", text: { en: "p99 marker: 3000 ms", bn: "p99 মার্কার: 3000 ms" } }],
    },
    {
      title: { en: "Threshold on p95", bn: "p95-এ থ্রেশহোল্ড" },
      body: {
        en: "The threshold p(95)<200 means 95 % of requests must be below 200 ms. It fails with 8 slow requests. Drag the slider: from 6 slow requests it fails (example range).",
        bn: "p(95)<200 থ্রেশহোল্ড মানে ৯৫% অনুরোধ 200 ms-এর নিচে থাকতে হবে। ৮টা ধীর অনুরোধে এটা ব্যর্থ। স্লাইডার টানুন: ৬টা থেকে ব্যর্থ (উদাহরণ সীমা)।",
      },
      changed: [{ kind: "add", text: { en: "Threshold p(95)<200 fails", bn: "থ্রেশহোল্ড p(95)<200 ব্যর্থ" } }, { kind: "change", text: { en: "Slider: 5 passes, 6 fails", bn: "স্লাইডার: ৫-এ সফল, ৬-এ ব্যর্থ" } }],
    },
    {
      title: { en: "Read p95, not only avg", bn: "শুধু avg নয়, p95 পড়ুন" },
      body: {
        en: "Start with the thresholds block at the top of the summary. A failed threshold means the goal was not met. Then read p(95) and p(99) next to the average.",
        bn: "summary-র উপরের থ্রেশহোল্ড ব্লক দিয়ে শুরু করুন। থ্রেশহোল্ড ব্যর্থ মানে লক্ষ্য পূরণ হয়নি। তারপর গড়ের পাশে p(95) আর p(99) পড়ুন।",
      },
      changed: [{ kind: "add", text: { en: "Read thresholds first", bn: "আগে থ্রেশহোল্ড পড়ুন" } }],
    },
  ],
  learn: [
    { text: { en: "How avg and median are worked out", bn: "গড় আর মিডিয়ান কীভাবে হিসাব হয়" }, step: 1 },
    { text: { en: "Why the average can hide slow users", bn: "গড় কেন ধীর ব্যবহারকারীদের লুকায়" }, step: 2 },
    { text: { en: "What p(95) and p(99) mean", bn: "p(95) আর p(99) কী বোঝায়" }, step: 4 },
    { text: { en: "Why a threshold uses a percentile", bn: "থ্রেশহোল্ড কেন percentile ব্যবহার করে" }, step: 5 },
  ],
  recap: {
    en: "In the page's example the average is about 300 ms, but p95 is 3 s. Read the thresholds first, then p(95) and p(99) with the average. The slider range is an example.",
    bn: "পেজের উদাহরণে গড় প্রায় 300 ms, কিন্তু p95 হলো 3 s। আগে থ্রেশহোল্ড পড়ুন, তারপর গড়ের সাথে p(95) ও p(99)। স্লাইডারের সীমা একটা উদাহরণ।",
  },
};
