import type { VisualDef } from "./defs.ts";

/** The text of the k6 case-study visual. All numbers are from the page (one local run). */
export const DEF: VisualDef = {
  id: "k6-case-study-deadlock",
  title: { en: "p95 passes, failures hide", bn: "p95 পাস করে, ব্যর্থতা লুকিয়ে থাকে" },
  promise: {
    en: "Step through four windows: p95 stays under 1000 ms while failures spike in w2 and w3. Then find the cause.",
    bn: "চারটা window ধাপে ধাপে দেখুন: p95 1000 ms-এর নিচে থাকে, অথচ w2 আর w3-তে ব্যর্থতা বাড়ে। তারপর কারণটা খুঁজুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Four windows, 13 flows", bn: "চারটা window, ১৩টা flow" },
      body: {
        en: "The test has 4 windows of 30 seconds. They run 2, 3, 4 and 4 flows: 13 flows in all. Each flow sends 1 request per second.",
        bn: "টেস্টে ৩০ সেকেন্ডের ৪টা window আছে। সেগুলোতে ২, ৩, ৪ আর ৪টা flow চলে: মোট ১৩টা। প্রতিটা flow প্রতি সেকেন্ডে ১টা অনুরোধ পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "4 windows: 2, 3, 4, 4 flows", bn: "৪টা window: ২, ৩, ৪, ৪ flow" } }],
    },
    {
      title: { en: "w1 stays calm", bn: "w1 শান্ত থাকে" },
      body: {
        en: "Window w1 runs 2 flows. The worst p95 is 291.5 ms and no request fails. Both numbers look good.",
        bn: "w1 window-তে ২টা flow চলে। সবচেয়ে খারাপ p95 হলো 291.5 ms, আর কোনো অনুরোধ ব্যর্থ হয় না। দুটো সংখ্যাই ভালো।",
      },
      changed: [{ kind: "add", text: { en: "w1: p95 291.5 ms, 0% failed", bn: "w1: p95 291.5 ms, ০% ব্যর্থ" } }],
    },
    {
      title: { en: "w2 failures start", bn: "w2-তে ব্যর্থতা শুরু" },
      body: {
        en: "Window w2 runs 3 flows. The p95 is still low, 375.1 ms at worst. But send money fails 12.9% and payment fails 32.26%: 14 failed requests.",
        bn: "w2 window-তে ৩টা flow। p95 এখনো কম, সবচেয়ে খারাপ 375.1 ms। কিন্তু send money ১২.৯% আর payment ৩২.২৬% ব্যর্থ: মোট ১৪টা ব্যর্থ অনুরোধ।",
      },
      changed: [{ kind: "add", text: { en: "w2: 14 of 93 failed", bn: "w2: ৯৩টার ১৪টা ব্যর্থ" } }],
    },
    {
      title: { en: "w3 peaks at 58%", bn: "w3 শীর্ষে, ৫৮%" },
      body: {
        en: "Window w3 runs 4 flows. The worst p95 is 375.5 ms, yet payment fails 58.06%. In all, 50 of 124 requests fail: 40%.",
        bn: "w3 window-তে ৪টা flow। সবচেয়ে খারাপ p95 হলো 375.5 ms, তবু payment ৫৮.০৬% ব্যর্থ। মোট ১২৪টার ৫০টা অনুরোধ ব্যর্থ: ৪০%।",
      },
      changed: [{ kind: "add", text: { en: "w3: 50 of 124 failed", bn: "w3: ১২৪টার ৫০টা ব্যর্থ" } }],
    },
    {
      title: { en: "w4: same load, clean", bn: "w4: একই লোড, পরিষ্কার" },
      body: {
        en: "Window w4 also runs 4 flows, the same load as w3. All 123 requests pass. Its p95, 417.9 ms, is the worst of the run.",
        bn: "w4 window-তেও ৪টা flow, w3-র মতোই লোড। ১২৩টা অনুরোধই পাস করে। এর p95 হলো 417.9 ms, পুরো রানের মধ্যে সবচেয়ে বেশি।",
      },
      changed: [{ kind: "add", text: { en: "w4: 0 failed, p95 417.9 ms", bn: "w4: ০ ব্যর্থ, p95 417.9 ms" } }],
    },
    {
      title: { en: "p95 hides failures", bn: "p95 ব্যর্থতা লুকায়" },
      body: {
        en: "Every window is far under the 1000 ms limit, so p95 alone looks green. Use the switch: with the failure rate on, w2 and w3 stand out.",
        bn: "প্রতিটা window ১০০০ ms সীমার অনেক নিচে, তাই শুধু p95 দেখলে সব সবুজ লাগে। সুইচ ব্যবহার করুন: ব্যর্থতার হার চালু করলে w2 আর w3 চোখে পড়ে।",
      },
      changed: [
        { kind: "add", text: { en: "Limit: p95 under 1000 ms", bn: "সীমা: p95 1000 ms-এর নিচে" } },
        { kind: "change", text: { en: "Switch: p95 only or both", bn: "সুইচ: শুধু p95 বা দুটোই" } },
      ],
    },
    {
      title: { en: "Shared accounts lock", bn: "শেয়ার করা account লক হয়" },
      body: {
        en: "In w2 and w3, deposits write to Customer 1 and Customer 2 while the same customers send money and pay. So 2 or 3 flows lock the same accounts. In w4, no sender is shared.",
        bn: "w2 আর w3-তে deposit Customer 1 ও Customer 2-তে লেখে, একই সময়ে তারাই টাকা পাঠায় ও পেমেন্ট করে। তাই ২ বা ৩টা flow একই account লক করে। w4-এ কোনো sender শেয়ার হয় না।",
      },
      changed: [
        { kind: "add", text: { en: "Customer 1 and 2 locked", bn: "Customer 1 ও 2 লক" } },
        { kind: "add", text: { en: "w4: no shared account", bn: "w4: শেয়ার করা account নেই" } },
      ],
    },
    {
      title: { en: "Deadlock is the cause", bn: "কারণ হলো deadlock" },
      body: {
        en: "All 64 failures are HTTP 500 from a MySQL deadlock. The Transactions table has no index on account, so a locked read scans the table. Failures follow shared accounts, not load.",
        bn: "৬৪টা ব্যর্থতাই MySQL deadlock থেকে আসা HTTP 500। Transactions টেবিলে account-এর index নেই, তাই locked read পুরো টেবিল স্ক্যান করে। ব্যর্থতা শেয়ার করা account-কে অনুসরণ করে, লোডকে নয়।",
      },
      changed: [
        { kind: "add", text: { en: "64 × HTTP 500, MySQL deadlock", bn: "৬৪টা HTTP 500, MySQL deadlock" } },
        { kind: "add", text: { en: "No index on account", bn: "account-এ index নেই" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why a passing p95 can hide failures", bn: "পাস করা p95 কেন ব্যর্থতা লুকাতে পারে" }, step: 5 },
    { text: { en: "Why equal load can fail in w3 and pass in w4", bn: "সমান লোডে w3 ব্যর্থ আর w4 পাস কেন" }, step: 4 },
    { text: { en: "How windows with different mixes point to a cause", bn: "আলাদা মিক্সের window কীভাবে কারণ দেখায়" }, step: 6 },
    { text: { en: "What caused the 64 failures", bn: "৬৪টা ব্যর্থতার কারণ কী ছিল" }, step: 7 },
  ],
  recap: {
    en: "The worst p95 was 417.9 ms against a 1000 ms limit, yet 15.24% of 420 requests failed. Failures followed shared accounts, not load. One local run, not a benchmark.",
    bn: "সবচেয়ে খারাপ p95 ছিল 417.9 ms, সীমা 1000 ms, তবু ৪২০টা অনুরোধের ১৫.২৪% ব্যর্থ হয়েছে। ব্যর্থতা শেয়ার করা account-কে অনুসরণ করেছে, লোডকে নয়। একটা লোকাল রান, benchmark নয়।",
  },
};
