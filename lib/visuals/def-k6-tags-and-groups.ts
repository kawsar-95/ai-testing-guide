import type { VisualDef } from "./defs.ts";

/** The text of the k6 tags and groups visual. The numbers 180 ms and 770 ms are example numbers. */
export const DEF: VisualDef = {
  id: "k6-tags-and-groups",
  title: { en: "One blurry line becomes two", bn: "একটা ঝাপসা লাইন দুটো হয়ে যায়" },
  promise: {
    en: "Tag two endpoints and watch one mixed p95 split into per-endpoint lines with their own thresholds.",
    bn: "দুটো endpoint-এ tag লাগান আর দেখুন একটা মিশ্র p95 আলাদা আলাদা লাইনে ভাগ হয়, প্রতিটার নিজের threshold সহ।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Two endpoints, one line", bn: "দুটো endpoint, একটা লাইন" },
      body: {
        en: "The script calls two endpoints in each iteration, quotes and headers. k6 shows one http_req_duration line for both. The line is a mix of the two.",
        bn: "স্ক্রিপ্ট প্রতিটা iteration-এ দুটো endpoint কল করে, quotes আর headers। k6 দুটোর জন্য একটাই http_req_duration লাইন দেখায়। লাইনটা দুটোর মিশ্রণ।",
      },
      changed: [{ kind: "add", text: { en: "One mixed line, p95 770 ms", bn: "একটা মিশ্র লাইন, p95 770 ms" } }],
    },
    {
      title: { en: "Who is slow?", bn: "কে ধীর?" },
      body: {
        en: "The p(95) covers all 72 requests together. The output does not show which endpoint caused it. Both endpoints look the same. These times are example numbers.",
        bn: "p(95) সব 72টা request একসাথে ধরে। কোন endpoint এর কারণ, আউটপুটে বোঝা যায় না। দুটোই একরকম দেখায়। এই সময়গুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Slow endpoint: unknown", bn: "ধীর endpoint: অজানা" } }],
    },
    {
      title: { en: "Add a tag to each", bn: "প্রতিটায় tag লাগান" },
      body: {
        en: "Add the tags field to each request: endpoint quotes and endpoint headers. The tag is a key-value label on the request, so the dots now have two colours.",
        bn: "প্রতিটা request-এ tags field যোগ করুন: endpoint quotes আর endpoint headers। tag হলো request-এর নাম-মান লেবেল, তাই ডটগুলো এখন দুই রঙের।",
      },
      changed: [{ kind: "add", text: { en: "Tags endpoint:quotes, endpoint:headers", bn: "ট্যাগ endpoint:quotes, endpoint:headers" } }],
    },
    {
      title: { en: "A sub-metric per tag", bn: "প্রতি tag-এ sub-metric" },
      body: {
        en: "k6 makes a sub-metric for each tag value. The mixed line stays, and two lines with endpoint join it. Example: quotes 180 ms, headers 770 ms. Now you see who is slow.",
        bn: "k6 প্রতিটা tag-মানের জন্য একটা sub-metric বানায়। মিশ্র লাইন থাকে, আর endpoint সহ দুটো লাইন যোগ হয়। উদাহরণ: quotes 180 ms, headers 770 ms। এবার ধীরটা চেনা যায়।",
      },
      changed: [{ kind: "add", text: { en: "Two sub-metric lines", bn: "দুটো sub-metric লাইন" } }, { kind: "change", text: { en: "Slow endpoint: headers", bn: "ধীর endpoint: headers" } }],
    },
    {
      title: { en: "Threshold per tag", bn: "প্রতি tag-এ threshold" },
      body: {
        en: "A threshold key can name a metric and a tag in braces. A threshold on a sub-metric limits only the requests with that tag. Each endpoint gets its own p(95)<1000.",
        bn: "threshold key-তে একটা metric আর braces-এর ভেতরে একটা tag লেখা যায়। sub-metric-এর threshold শুধু ওই tag-ওয়ালা request-কে সীমা দেয়। প্রতিটা endpoint পায় নিজের p(95)<1000।",
      },
      changed: [{ kind: "add", text: { en: "Two thresholds, one per tag", bn: "দুটো threshold, প্রতি tag-এ একটা" } }],
    },
    {
      title: { en: "A group wraps steps", bn: "group ধাপ মুড়ে রাখে" },
      body: {
        en: "group(name, fn) wraps part of the script. k6 emits group_duration, and each request inside gets the group tag ::List quotes. A group labels the code, a tag labels the request.",
        bn: "group(name, fn) স্ক্রিপ্টের একটা অংশ মুড়ে রাখে। k6 group_duration পাঠায়, আর ভেতরের প্রতিটা request group tag ::List quotes পায়। group কোডের লেবেল, tag request-এর লেবেল।",
      },
      changed: [{ kind: "add", text: { en: "group_duration metric", bn: "group_duration মেট্রিক" } }, { kind: "add", text: { en: "group tag ::List quotes", bn: "group ট্যাগ ::List quotes" } }],
    },
    {
      title: { en: "Break it: same key twice", bn: "ভাঙুন: একই key দুইবার" },
      body: {
        en: "Write http_req_duration twice in thresholds, p(95)<1000 then p(95)<500. A second property with the same name replaces the first, with no warning. Only p(95)<500 stays, and 770 ms fails it.",
        bn: "thresholds-এ http_req_duration দুইবার লিখুন, p(95)<1000 তারপর p(95)<500। একই নামের দ্বিতীয় property প্রথমটাকে বদলে দেয়, কোনো warning ছাড়া। শুধু p(95)<500 থাকে, আর 770 ms তাতে ব্যর্থ হয়।",
      },
      changed: [{ kind: "change", text: { en: "Thresholds: 2 keys, 1 active", bn: "threshold: 2 key, 1টা সক্রিয়" } }, { kind: "change", text: { en: "p(95)<1000 is lost", bn: "p(95)<1000 হারিয়ে যায়" } }],
    },
  ],
  learn: [
    { text: { en: "Why a mixed p95 hides the slow endpoint", bn: "মিশ্র p95 কেন ধীর endpoint লুকায়" }, step: 1 },
    { text: { en: "How a tag makes a sub-metric", bn: "tag কীভাবে sub-metric বানায়" }, step: 3 },
    { text: { en: "How to set a threshold on a tag", bn: "tag-এ threshold কীভাবে দিতে হয়" }, step: 4 },
    { text: { en: "What a group adds: group_duration", bn: "group কী যোগ করে: group_duration" }, step: 5 },
    { text: { en: "Why a repeated threshold key loses a limit", bn: "একই threshold key কেন একটা সীমা হারায়" }, step: 6 },
  ],
  recap: {
    en: "One mixed line cannot name the slow endpoint. A tag adds a sub-metric line for each endpoint. Keep each threshold key once, or the last one wins. The 180 ms and 770 ms are example numbers.",
    bn: "একটা মিশ্র লাইন ধীর endpoint-এর নাম বলতে পারে না। tag প্রতিটা endpoint-এর জন্য একটা sub-metric লাইন যোগ করে। প্রতিটা threshold key একবারই লিখুন, নইলে শেষটা জেতে। 180 ms আর 770 ms উদাহরণ সংখ্যা।",
  },
};
