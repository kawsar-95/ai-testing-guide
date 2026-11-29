import type { VisualDef } from "./defs.ts";

/** The text of the k6 reports and dashboard visual. */
export const DEF: VisualDef = {
  id: "k6-reports-and-dashboard",
  title: { en: "One run, four ways out", bn: "একটা run, চারটা বের হওয়ার পথ" },
  promise: {
    en: "Follow one finished run into handleSummary, the web dashboard, raw JSON/CSV and summary-export.",
    bn: "একটা শেষ হওয়া run অনুসরণ করুন: handleSummary, web dashboard, raw JSON/CSV আর summary-export-এ।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "The test ends", bn: "টেস্ট শেষ হয়" },
      body: {
        en: "After the test, k6 collects the metrics into one object called data. Four outputs can carry it out. All four are off. k6 would print its default summary.",
        bn: "টেস্টের পর k6 সব metric একটা data object-এ রাখে। চারটা output সেটা বাইরে নিতে পারে। এখন চারটাই বন্ধ। k6 তার default summary ছাপত।",
      },
      changed: [{ kind: "add", text: { en: "The data object", bn: "data অবজেক্ট" } }, { kind: "add", text: { en: "Four outputs, all off", bn: "চারটা output, সব বন্ধ" } }],
    },
    {
      title: { en: "handleSummary", bn: "handleSummary ফাংশন" },
      body: {
        en: "k6 passes data to your handleSummary function. It returns a map: each key is stdout, stderr or a file path. Here it writes summary.json. The size is small and fixed (example numbers).",
        bn: "k6 data-কে আপনার handleSummary function-এ দেয়। function একটা map ফেরত দেয়: প্রতিটা key stdout, stderr বা ফাইলের path। এখানে summary.json লেখা হয়। আকার ছোট ও স্থির (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "summary.json written", bn: "summary.json লেখা হলো" } }, { kind: "change", text: { en: "Default summary: replaced", bn: "default summary: বদলে গেল" } }],
    },
    {
      title: { en: "Default summary gone", bn: "default summary নেই" },
      body: {
        en: "If your script exports handleSummary, k6 does not print its default summary. To keep a text summary, call textSummary from the k6 JS utilities library and return it under stdout.",
        bn: "script handleSummary export করলে k6 তার default summary ছাপে না। টেক্সট summary রাখতে k6 JS utilities library-র textSummary call করে stdout key-তে ফেরত দিন।",
      },
      changed: [{ kind: "add", text: { en: "stdout: textSummary", bn: "stdout-এ textSummary" } }, { kind: "change", text: { en: "Default summary: not printed", bn: "default summary ছাপা হয় না" } }],
    },
    {
      title: { en: "Web dashboard", bn: "ওয়েব dashboard" },
      body: {
        en: "Set K6_WEB_DASHBOARD=true. The dashboard is built into k6 v2 and shows results live while the test runs. The default address is localhost, port 5665. It updates every 10 s by default.",
        bn: "K6_WEB_DASHBOARD=true সেট করুন। dashboard k6 v2-এর ভেতরেই আছে, টেস্ট চলার সময় ফল live দেখায়। default address localhost, port 5665। default-এ প্রতি 10 s-এ update হয়।",
      },
      changed: [{ kind: "add", text: { en: "Live page on port 5665", bn: "port 5665-এ live পেজ" } }, { kind: "add", text: { en: "Update every 10 s", bn: "প্রতি 10 s-এ update" } }],
    },
    {
      title: { en: "HTML report", bn: "HTML রিপোর্ট" },
      body: {
        en: "K6_WEB_DASHBOARD_EXPORT saves one HTML file. It has graphs only if the test lasts more than 3 times the 10 s period, so more than 30 s. Move the slider and watch the report.",
        bn: "K6_WEB_DASHBOARD_EXPORT একটা HTML ফাইল সেভ করে। টেস্ট 10 s period-এর ৩ গুণের বেশি, মানে 30 s-এর বেশি চললেই graph থাকে। স্লাইডার সরিয়ে report দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "HTML file at the end", bn: "শেষে একটা HTML ফাইল" } }, { kind: "add", text: { en: "Rule: more than 30 s", bn: "নিয়ম: 30 s-এর বেশি" } }],
    },
    {
      title: { en: "Raw data points", bn: "কাঁচা data point" },
      body: {
        en: "--out json=… or --out csv=… writes every sample, one line each. The file grows with every request, while the summary stays one small object. Slide the run length (example numbers).",
        bn: "--out json=… বা --out csv=… প্রতিটা sample লেখে, প্রতিটা একটা লাইনে। প্রতিটা request-এ ফাইল বাড়ে, কিন্তু summary ছোট একটা object-ই থাকে। run-এর সময় সরান (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "One line per sample", bn: "প্রতি sample-এ একটা লাইন" } }, { kind: "change", text: { en: "Raw file grows with the run", bn: "run-এর সাথে raw ফাইল বাড়ে" } }],
    },
    {
      title: { en: "Break it: short run", bn: "ভাঙুন: ছোট run" },
      body: {
        en: "--summary-export is the older way to save the summary as JSON; the docs prefer handleSummary. Now break the report: drag the slider to 30 s or less and k6 skips the HTML file.",
        bn: "--summary-export হলো summary JSON-এ সেভ করার পুরনো উপায়; docs handleSummary পছন্দ করে। এবার report ভাঙুন: স্লাইডার 30 s বা কমে টানলে k6 HTML ফাইল লেখে না।",
      },
      changed: [{ kind: "add", text: { en: "--summary-export: older way", bn: "--summary-export: পুরনো উপায়" } }, { kind: "change", text: { en: "30 s or less: no report", bn: "30 s বা কম: report নেই" } }],
    },
  ],
  learn: [
    { text: { en: "What handleSummary returns", bn: "handleSummary কী ফেরত দেয়" }, step: 1 },
    { text: { en: "Why the default summary disappears", bn: "default summary কেন হারায়" }, step: 2 },
    { text: { en: "The 3 x period rule for the report", bn: "report-এর ৩ গুণ period-এর নিয়ম" }, step: 4 },
    { text: { en: "Why raw files get large", bn: "raw ফাইল কেন বড় হয়" }, step: 5 },
  ],
  recap: {
    en: "The summary is one small object, the raw file grows with every request, and the HTML report needs a run longer than 3 periods. File sizes and request rates are example numbers.",
    bn: "summary ছোট একটা object, raw ফাইল প্রতিটা request-এ বাড়ে, আর HTML report-এর জন্য run 3 period-এর বেশি লম্বা হতে হয়। ফাইলের আকার ও request-এর হার উদাহরণ সংখ্যা।",
  },
};
