import type { VisualDef } from "./defs.ts";

/** The text of the observability visual. The 0.5 s of the other spans is an example number. */
export const DEF: VisualDef = {
  id: "architecture-observability",
  title: { en: "From slow login to the cause", bn: "ধীর লগইন থেকে কারণ পর্যন্ত" },
  promise: {
    en: "Follow a slow login from a metric to the logs to one trace, and find the slow SMS call.",
    bn: "একটা ধীর লগইনকে মেট্রিক থেকে লগ, তারপর একটা ট্রেস পর্যন্ত অনুসরণ করুন, আর ধীর SMS কলটা খুঁজে বের করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Students report slow login", bn: "ধীর লগইনের অভিযোগ" },
      body: {
        en: "Students say that login in the LMS is slow. Without observability, developers guess and read code at random. On a normal day the login p95 latency is 300 ms.",
        bn: "শিক্ষার্থীরা বলছে LMS-এ লগইন ধীর। অবজার্ভেবিলিটি না থাকলে ডেভেলপাররা অনুমান করে আর এলোমেলোভাবে কোড পড়ে। স্বাভাবিক দিনে লগইনের p95 latency 300 ms।",
      },
      changed: [{ kind: "add", text: { en: "Login p95: 300 ms", bn: "লগইন p95: 300 ms" } }],
    },
    {
      title: { en: "Metric: p95 jumps", bn: "মেট্রিক: p95 লাফায়" },
      body: {
        en: "Metrics show that login p95 latency went up from 300 ms to 3 s. A metric tells you that something is wrong. It does not tell you why.",
        bn: "মেট্রিক দেখায় লগইনের p95 latency 300 ms থেকে বেড়ে 3 s হয়েছে। মেট্রিক জানায় কিছু একটা ভুল আছে। কেন ভুল, তা বলে না।",
      },
      changed: [{ kind: "add", text: { en: "Login p95: 3 s", bn: "লগইন p95: 3 s" } }, { kind: "add", text: { en: "Signal 1: metrics", bn: "সিগন্যাল ১: মেট্রিক" } }],
    },
    {
      title: { en: "Logs: SMS timeouts", bn: "লগ: SMS টাইমআউট" },
      body: {
        en: "Logs show timeouts from the SMS provider that sends the login code. But the lines of different logins are mixed, and nothing says which line belongs to which request.",
        bn: "লগে দেখা যায় লগইন কোড পাঠানো SMS provider থেকে টাইমআউট আসছে। কিন্তু আলাদা লগইনের লাইন মিশে আছে, আর কোন লাইন কোন অনুরোধের, তা বোঝা যায় না।",
      },
      changed: [{ kind: "add", text: { en: "Log lines: SMS timeouts", bn: "লগ লাইন: SMS টাইমআউট" } }],
    },
    {
      title: { en: "Share a trace ID", bn: "একটা ট্রেস ID শেয়ার" },
      body: {
        en: "A shared ID links the logs to a trace. The W3C Trace Context standard defines HTTP headers that carry this ID from service to service. Now one request has its own log lines.",
        bn: "একটা shared ID লগকে ট্রেসের সাথে জোড়ে। W3C Trace Context standard এমন HTTP header ঠিক করে, যা এই ID এক সার্ভিস থেকে আরেক সার্ভিসে নিয়ে যায়। এখন একটা অনুরোধের নিজের লগ লাইন আছে।",
      },
      changed: [{ kind: "add", text: { en: "Trace ID on each log line", bn: "প্রতি লগ লাইনে ট্রেস ID" } }, { kind: "change", text: { en: "One request's lines light up", bn: "একটা অনুরোধের লাইন জ্বলে" } }],
    },
    {
      title: { en: "Open the trace", bn: "ট্রেস খুলুন" },
      body: {
        en: "A trace is the path of one request. Its spans are units of work: API gateway, backend, DB, and SMS provider. The other spans take 0.5 s in total (example numbers).",
        bn: "ট্রেস হলো একটা অনুরোধের পথ। এর span-গুলো কাজের একক: API গেটওয়ে, ব্যাকএন্ড, DB আর SMS provider। অন্য span-গুলো মোট 0.5 s নেয় (উদাহরণের সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Trace tree with 4 spans", bn: "৪টা span-সহ ট্রেস ট্রি" } }, { kind: "add", text: { en: "Signal 3: traces", bn: "সিগন্যাল ৩: ট্রেস" } }],
    },
    {
      title: { en: "Find the slow span", bn: "ধীর span খুঁজুন" },
      body: {
        en: "The call to the SMS provider takes 2.5 s of the 3 s trace. Move the slider to change the SMS time, and watch the total and the share move.",
        bn: "SMS provider-কে করা কলটা 3 s-এর ট্রেসের 2.5 s নেয়। স্লাইডার সরিয়ে SMS-এর সময় বদলান, আর মোট সময় ও ভাগ কীভাবে বদলায় দেখুন।",
      },
      changed: [{ kind: "change", text: { en: "SMS span: 2.5 s of 3 s", bn: "SMS span: 3 s-এর 2.5 s" } }, { kind: "add", text: { en: "Slowest span lights up", bn: "সবচেয়ে ধীর span জ্বলে" } }],
    },
    {
      title: { en: "Name the cause", bn: "কারণটা বলুন" },
      body: {
        en: "Now the cause is clear: the call to the SMS provider. Nobody had to guess. The metric told us that, the logs told us what, and the trace told us where.",
        bn: "এখন কারণ পরিষ্কার: SMS provider-কে করা কল। কাউকে অনুমান করতে হয়নি। মেট্রিক বলল কী, লগ বলল কী ঘটেছে, আর ট্রেস বলল কোথায়।",
      },
      changed: [{ kind: "add", text: { en: "Cause: SMS provider call", bn: "কারণ: SMS provider কল" } }],
    },
    {
      title: { en: "Lose the trace ID", bn: "ট্রেস ID হারান" },
      body: {
        en: "Without one shared ID, you cannot join the log lines of one request across services. The lines stay mixed and the logs no longer lead to the trace. Always carry a request ID.",
        bn: "একটা shared ID ছাড়া বিভিন্ন সার্ভিস জুড়ে একটা অনুরোধের লগ লাইন জোড়া লাগানো যায় না। লাইনগুলো মিশে থাকে, আর লগ থেকে ট্রেসে যাওয়া যায় না। সবসময় request ID বহন করুন।",
      },
      changed: [{ kind: "change", text: { en: "Lines no longer join", bn: "লাইন আর জোড়া যায় না" } }],
    },
  ],
  learn: [
    { text: { en: "What metrics, logs, and traces each tell you", bn: "মেট্রিক, লগ ও ট্রেস প্রতিটা কী বলে" }, step: 4 },
    { text: { en: "How a shared ID joins logs to a trace", bn: "shared ID কীভাবে লগকে ট্রেসের সাথে জোড়ে" }, step: 3 },
    { text: { en: "How a span shows where the time went", bn: "span কীভাবে দেখায় সময় কোথায় গেল" }, step: 5 },
    { text: { en: "Why a missing request ID hurts", bn: "request ID না থাকলে কেন সমস্যা" }, step: 7 },
  ],
  recap: {
    en: "Metrics told us that login was slow, logs told us what happened, and one trace told us where: the SMS call took 2.5 s of 3 s. A shared ID joins them. The 0.5 s of the other spans is an example.",
    bn: "মেট্রিক বলল লগইন ধীর, লগ বলল কী ঘটেছে, আর একটা ট্রেস বলল কোথায়: SMS কল 3 s-এর 2.5 s নিয়েছে। একটা shared ID এগুলোকে জোড়ে। অন্য span-গুলোর 0.5 s উদাহরণ।",
  },
};
