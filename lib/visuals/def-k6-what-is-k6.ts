import type { VisualDef } from "./defs.ts";

/** The text of the "What Is k6?" visual. */
export const DEF: VisualDef = {
  id: "k6-what-is-k6",
  title: { en: "One JavaScript file, run by k6", bn: "একটা JavaScript ফাইল, k6 দিয়ে চালানো" },
  promise: {
    en: "See a short script run inside k6, then try three imports to learn why k6 is not Node.js.",
    bn: "একটা ছোট স্ক্রিপ্ট k6-এর ভেতরে চলতে দেখুন, তারপর তিনটা ইমপোর্ট চেষ্টা করে দেখুন কেন k6 Node.js নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Write a short file", bn: "একটা ছোট ফাইল লিখুন" },
      body: {
        en: "A k6 test is a short JavaScript file. This one sends one request to the QuickPizza demo site.",
        bn: "k6 টেস্ট হলো একটা ছোট JavaScript ফাইল। এটা QuickPizza ডেমো সাইটে একটা অনুরোধ পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "Test file script.js", bn: "টেস্ট ফাইল script.js" } }],
    },
    {
      title: { en: "k6 runs the file", bn: "k6 ফাইলটা চালায়" },
      body: {
        en: "k6 runs your script in an embedded JavaScript engine. The project says this gives the performance of Go with the scripting familiarity of JavaScript.",
        bn: "k6 আপনার স্ক্রিপ্ট একটা embedded JavaScript engine-এ চালায়। প্রজেক্ট বলে, এতে Go-এর performance আর JavaScript-এর পরিচিত scripting পাওয়া যায়।",
      },
      changed: [{ kind: "add", text: { en: "k6 engine: Go + embedded JS", bn: "k6 ইঞ্জিন: Go + এমবেডেড JS" } }],
    },
    {
      title: { en: "Import, then request", bn: "ইমপোর্ট, তারপর অনুরোধ" },
      body: {
        en: "The script imports k6/http, which comes with k6. Then http.get sends the request. Pick another import below to see what changes.",
        bn: "স্ক্রিপ্ট k6/http ইমপোর্ট করে, যা k6-এর সাথেই আসে। তারপর http.get অনুরোধ পাঠায়। নিচে অন্য একটা ইমপোর্ট বেছে দেখুন কী বদলায়।",
      },
      changed: [{ kind: "add", text: { en: "Request to the server: 1", bn: "সার্ভারে অনুরোধ: 1" } }, { kind: "add", text: { en: "Control: pick an import", bn: "কন্ট্রোল: ইমপোর্ট বাছুন" } }],
    },
    {
      title: { en: "Not Node.js", bn: "Node.js নয়" },
      body: {
        en: "k6 is not Node.js and not a browser. The fs and os modules do not work. For npm packages, build your script with a bundler first.",
        bn: "k6 Node.js নয়, browser-ও নয়। fs ও os module কাজ করে না। npm package লাগলে আগে bundler দিয়ে স্ক্রিপ্ট build করতে হয়।",
      },
      changed: [{ kind: "change", text: { en: "fs fails, k6/http works", bn: "fs ব্যর্থ, k6/http কাজ করে" } }],
    },
    {
      title: { en: "Four protocols built in", bn: "চারটা প্রোটোকল built-in" },
      body: {
        en: "Out of the box k6 supports HTTP/1.1, HTTP/2, WebSockets, and gRPC. It starts with HTTP/1.1 and upgrades to HTTP/2 by itself if the server supports it.",
        bn: "k6 আলাদা কিছু ছাড়াই HTTP/1.1, HTTP/2, WebSockets ও gRPC সাপোর্ট করে। এটা HTTP/1.1 দিয়ে শুরু করে, সার্ভার চাইলে নিজেই HTTP/2-তে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Protocols out of the box: 4", bn: "বিল্ট-ইন প্রোটোকল: 4" } }],
    },
    {
      title: { en: "Thresholds judge the run", bn: "থ্রেশহোল্ড রান বিচার করে" },
      body: {
        en: "A threshold is a pass or fail rule on a metric. A failed threshold fails the test. A failed check does not fail the test by itself.",
        bn: "threshold হলো একটা metric-এর pass বা fail নিয়ম। threshold ব্যর্থ হলে টেস্ট ব্যর্থ হয়। check নিজে টেস্ট ব্যর্থ করে না।",
      },
      changed: [{ kind: "add", text: { en: "Threshold: fail means test fails", bn: "threshold ব্যর্থ মানে টেস্ট ব্যর্থ" } }],
    },
    {
      title: { en: "Output to InfluxDB v1", bn: "InfluxDB v1-এ আউটপুট" },
      body: {
        en: "k6 has a built-in output for InfluxDB v1 only. For InfluxDB v2 you build k6 with an extension, using the xk6 tool.",
        bn: "k6-এর built-in output শুধু InfluxDB v1-এর জন্য। InfluxDB v2-এর জন্য xk6 টুলে extension দিয়ে k6 build করতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "InfluxDB v1: built in", bn: "InfluxDB v1: বিল্ট-ইন" } }, { kind: "add", text: { en: "InfluxDB v2: extension", bn: "InfluxDB v2: extension লাগে" } }],
    },
  ],
  learn: [
    { text: { en: "What a k6 test file looks like", bn: "k6 টেস্ট ফাইল দেখতে কেমন" }, step: 0 },
    { text: { en: "Why k6 is JavaScript but not Node.js", bn: "k6 কেন JavaScript, কিন্তু Node.js নয়" }, step: 3 },
    { text: { en: "Which protocols work out of the box", bn: "কোন প্রোটোকল আলাদা কিছু ছাড়াই চলে" }, step: 4 },
    { text: { en: "What a threshold does to a test", bn: "threshold টেস্টের কী করে" }, step: 5 },
    { text: { en: "Why InfluxDB v2 needs an extension", bn: "InfluxDB v2-এ কেন extension লাগে" }, step: 6 },
  ],
  recap: {
    en: "A k6 test is a short JavaScript file run by an embedded engine, not by Node.js. Node.js modules such as fs fail, k6/http works, and a failed threshold fails the test.",
    bn: "k6 টেস্ট একটা ছোট JavaScript ফাইল, যা embedded engine চালায়, Node.js নয়। fs-এর মতো Node.js module ব্যর্থ হয়, k6/http কাজ করে, আর threshold ব্যর্থ হলে টেস্ট ব্যর্থ হয়।",
  },
};
