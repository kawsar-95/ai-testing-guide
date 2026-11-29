import type { VisualDef } from "./defs.ts";

/** The text of the k6 custom metrics visual. The 100 requests and the waiting times are example numbers. */
export const DEF: VisualDef = {
  id: "k6-custom-metrics",
  title: { en: "Four metrics, four shapes", bn: "চারটা মেট্রিক, চার রকম আকার" },
  promise: {
    en: "Feed the same stream of requests into Counter, Gauge, Rate and Trend and see what each reports.",
    bn: "একই অনুরোধের স্রোত Counter, Gauge, Rate আর Trend-এ দিন আর দেখুন প্রতিটা কী জানায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Why custom metrics", bn: "কেন custom metric" },
      body: {
        en: "Built-in metrics such as http_req_duration describe requests. A custom metric counts or times something you choose, like a failed login. The k6/metrics module has four types.",
        bn: "http_req_duration-এর মতো built-in metric অনুরোধের কথা বলে। custom metric এমন কিছু গোনে বা মাপে যা আপনি ঠিক করেন, যেমন ব্যর্থ login। k6/metrics module-এ চার ধরন আছে।",
      },
      changed: [{ kind: "add", text: { en: "Four types: Counter, Gauge, Rate, Trend", bn: "চার ধরন: Counter, Gauge, Rate, Trend" } }],
    },
    {
      title: { en: "Requests arrive", bn: "অনুরোধ আসে" },
      body: {
        en: "Each request calls add(value) on its metric. Here 100 requests arrive (example numbers). A request with status 400 or more counts as failed. Move the slider to fail some.",
        bn: "প্রতিটা অনুরোধ তার metric-এ add(value) কল করে। এখানে 100টা অনুরোধ আসে (উদাহরণ সংখ্যা)। status 400 বা তার বেশি হলে অনুরোধটা ব্যর্থ ধরা হয়। স্লাইডার সরিয়ে কিছু ব্যর্থ করুন।",
      },
      changed: [
        { kind: "add", text: { en: "100 requests (example numbers)", bn: "100টা অনুরোধ (উদাহরণ সংখ্যা)" } },
        { kind: "add", text: { en: "add(value) on each type", bn: "প্রতিটা ধরনে add(value)" } },
      ],
    },
    {
      title: { en: "Counter adds up", bn: "Counter যোগ করে" },
      body: {
        en: "A Counter adds up the values. The script adds 1 for each failed request, so its count is the number of failures.",
        bn: "Counter value যোগ করে যায়। script প্রতিটা ব্যর্থ অনুরোধে 1 যোগ করে, তাই তার count হলো ব্যর্থতার সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Counter: count = failures", bn: "Counter: count = ব্যর্থতা" } }],
    },
    {
      title: { en: "Gauge keeps latest", bn: "Gauge সবশেষটা রাখে" },
      body: {
        en: "A Gauge keeps the latest value. It holds the body size, 2847 bytes in the page's sample run. The summary also shows its min and max.",
        bn: "Gauge সবশেষ value রাখে। সে বডির সাইজ ধরে রাখে, পেজের নমুনা রানে 2847 bytes। summary-তে তার min আর max-ও দেখা যায়।",
      },
      changed: [{ kind: "add", text: { en: "Gauge: value 2847", bn: "Gauge: মান (value) 2847" } }],
    },
    {
      title: { en: "Rate gives a share", bn: "Rate দেয় অনুপাত" },
      body: {
        en: "A Rate is the share of values that are not zero, from 0.00 to 1.00. Here it is failed requests divided by all requests. Move the slider and watch it.",
        bn: "Rate হলো শূন্য নয় এমন value-র অনুপাত, 0.00 থেকে 1.00। এখানে এটা ব্যর্থ অনুরোধ ভাগ মোট অনুরোধ। স্লাইডার সরিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Rate: failed / all", bn: "Rate: ব্যর্থ / মোট" } }],
    },
    {
      title: { en: "Trend gives percentiles", bn: "Trend দেয় percentile" },
      body: {
        en: "A Trend gives min, max, average, median and percentiles of the waiting times. Here p(95) is 488 ms (example numbers). In this sample, failures do not move it.",
        bn: "Trend অপেক্ষার সময়ের min, max, average, median আর percentile দেয়। এখানে p(95) হলো 488 ms (উদাহরণ সংখ্যা)। এই নমুনায় ব্যর্থতা এটা নড়ায় না।",
      },
      changed: [{ kind: "add", text: { en: "Trend: p(95) = 488 ms", bn: "Trend: p(95) = 488 ms-এ" } }],
    },
    {
      title: { en: "A threshold on each", bn: "প্রতিটায় threshold" },
      body: {
        en: "Each type has a threshold with its own variable: count, value, rate or p(N). A lamp shows pass or fail. Note that rate<0.01 means under 1%, so 1 failure in 100 already fails.",
        bn: "প্রতিটা ধরনের threshold-এ নিজস্ব variable থাকে: count, value, rate বা p(N)। বাতি পাস বা ব্যর্থ দেখায়। খেয়াল করুন, rate<0.01 মানে ১%-এর কম, তাই 100-তে 1টা ব্যর্থতাই ব্যর্থ।",
      },
      changed: [
        { kind: "add", text: { en: "Four thresholds, four lamps", bn: "চারটা threshold, চারটা বাতি" } },
        { kind: "change", text: { en: "rate<0.01 means under 1%", bn: "rate<0.01 মানে ১%-এর কম" } },
      ],
    },
    {
      title: { en: "One fail fails the test", bn: "একটা ব্যর্থ হলে টেস্ট ব্যর্থ" },
      body: {
        en: "If a threshold fails, the test fails. With all 4 thresholds passing, k6 exits with code 0. Slide to 0 and to 1 failure to see the result flip.",
        bn: "কোনো threshold ব্যর্থ হলে টেস্টও ব্যর্থ হয়। ৪টা threshold-ই পাস করলে k6 exit code 0 দিয়ে শেষ হয়। স্লাইডার 0 আর 1 ব্যর্থতায় নিয়ে ফলাফল বদলাতে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Test result follows the lamps", bn: "টেস্টের ফলাফল বাতি অনুসরণ করে" } }],
    },
  ],
  learn: [
    { text: { en: "What Counter, Gauge, Rate and Trend report", bn: "Counter, Gauge, Rate আর Trend কী জানায়" }, step: 5 },
    { text: { en: "That a Rate goes from 0.00 to 1.00", bn: "Rate যে 0.00 থেকে 1.00 পর্যন্ত যায়" }, step: 4 },
    { text: { en: "Which threshold variable fits each type", bn: "কোন ধরনের জন্য কোন threshold variable" }, step: 6 },
    { text: { en: "Why one failed threshold fails the test", bn: "একটা threshold ব্যর্থ হলে কেন টেস্ট ব্যর্থ" }, step: 7 },
  ],
  recap: {
    en: "Counter adds up, Gauge keeps the latest, Rate gives a share and Trend gives percentiles. Each can have a threshold, and one failed threshold fails the test. The request numbers are examples.",
    bn: "Counter যোগ করে, Gauge সবশেষটা রাখে, Rate অনুপাত দেয় আর Trend percentile দেয়। প্রতিটায় threshold থাকতে পারে, আর একটা ব্যর্থ হলেই টেস্ট ব্যর্থ। অনুরোধের সংখ্যাগুলো উদাহরণ।",
  },
};
