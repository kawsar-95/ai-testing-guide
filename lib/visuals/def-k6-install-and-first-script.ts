import type { VisualDef } from "./defs.ts";

/** The text of the "first k6 script" visual. The 200 ms request time is an example number. */
export const DEF: VisualDef = {
  id: "k6-install-and-first-script",
  title: { en: "From install to first summary", bn: "ইনস্টল থেকে প্রথম summary পর্যন্ত" },
  promise: {
    en: "Run a 10-iteration script and watch iterations, sleeps and the summary lines add up.",
    bn: "১০ iteration-এর একটা স্ক্রিপ্ট চালান আর দেখুন iteration, sleep আর summary-র লাইনগুলো কীভাবে মেলে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Check the install", bn: "ইনস্টল দেখুন" },
      body: {
        en: "After the install, run k6 version. It shows the version that you installed. The version number on your machine will differ.",
        bn: "ইনস্টলের পর k6 version চালান। এতে আপনার ইনস্টল করা ভার্সন দেখা যায়। আপনার মেশিনের ভার্সন নম্বর আলাদা হবে।",
      },
      changed: [{ kind: "add", text: { en: "Terminal: k6 version", bn: "টার্মিনাল: k6 version" } }],
    },
    {
      title: { en: "The default function", bn: "মূল default function" },
      body: {
        en: "The script has a default function. It is the entry point. The iterations option sets how many times k6 runs it in total: 10.",
        bn: "স্ক্রিপ্টে একটা default function আছে। এটা entry point। iterations option ঠিক করে k6 মোট কতবার এটা চালাবে: ১০ বার।",
      },
      changed: [{ kind: "add", text: { en: "iterations: 10 · ten empty slots", bn: "iterations: 10 · ১০টা খালি ঘর" } }],
    },
    {
      title: { en: "One request goes out", bn: "একটা অনুরোধ যায়" },
      body: {
        en: "Each iteration sends one GET to the QuickPizza demo site. The request time is http_req_duration. Here it is 200 ms (example numbers).",
        bn: "প্রতিটা iteration QuickPizza ডেমো সাইটে একটা GET পাঠায়। অনুরোধের সময় হলো http_req_duration। এখানে 200 ms (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "GET to QuickPizza, 200 ms", bn: "QuickPizza-তে GET, 200 ms" } }, { kind: "change", text: { en: "http_reqs: 1", bn: "অনুরোধ http_reqs: 1" } }],
    },
    {
      title: { en: "sleep() waits", bn: "sleep() অপেক্ষা করে" },
      body: {
        en: "After the request, sleep(1) pauses the script, like a real user who reads the page. The sleep is part of the iteration. Move the slider to change it.",
        bn: "অনুরোধের পর sleep(1) স্ক্রিপ্ট থামায়, যেন একজন বাস্তব ব্যবহারকারী পেজ পড়ছে। sleep iteration-এর অংশ। স্লাইডার সরিয়ে বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Sleep bar after the request", bn: "অনুরোধের পরে sleep বার" } }, { kind: "add", text: { en: "iteration_duration: 1.2 s", bn: "সময় iteration_duration: 1.2 s" } }],
    },
    {
      title: { en: "Ten iterations", bn: "দশটা iteration" },
      body: {
        en: "k6 repeats the default function until 10 iterations are done, one request each. The total run time is about iterations times (request + sleep).",
        bn: "k6 default function ১০টা iteration শেষ না হওয়া পর্যন্ত চালায়, প্রতিটায় একটা অনুরোধ। মোট সময় প্রায় iteration × (অনুরোধ + sleep)।",
      },
      changed: [{ kind: "change", text: { en: "iterations: 10 / 10", bn: "রান iterations: 10 / 10" } }, { kind: "change", text: { en: "http_reqs: 10", bn: "অনুরোধ http_reqs: 10" } }],
    },
    {
      title: { en: "The summary prints", bn: "summary প্রিন্ট হয়" },
      body: {
        en: "When the test ends, k6 prints the end-of-test summary to stdout. http_reqs and iterations both say 10. The durations here are example numbers.",
        bn: "টেস্ট শেষ হলে k6 stdout-এ end-of-test summary প্রিন্ট করে। http_reqs আর iterations দুটোতেই 10। এখানকার সময়গুলো উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Summary card with 4 metrics", bn: "৪টা মেট্রিকের summary কার্ড" } }],
    },
    {
      title: { en: "Docker: script via stdin", bn: "Docker: stdin দিয়ে স্ক্রিপ্ট" },
      body: {
        en: "With Docker, the script file is not inside the container. Use docker run --rm -i grafana/k6 run - and k6 reads the script from stdin.",
        bn: "Docker-এ script ফাইল container-এর ভেতরে থাকে না। docker run --rm -i grafana/k6 run - চালালে k6 stdin থেকে স্ক্রিপ্ট পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Script goes in through stdin", bn: "স্ক্রিপ্ট stdin দিয়ে ঢোকে" } }, { kind: "change", text: { en: "Image: grafana/k6", bn: "ইমেজ: grafana/k6" } }],
    },
    {
      title: { en: "Read the gap", bn: "ফারাকটা পড়ুন" },
      body: {
        en: "iteration_duration is longer than http_req_duration, because the sleep is part of the iteration. Slide the sleep to 0 and the gap closes. http_reqs stays 10.",
        bn: "iteration_duration, http_req_duration-এর চেয়ে বেশি, কারণ sleep iteration-এর অংশ। sleep 0 করলে ফারাক বন্ধ হয়। http_reqs থাকে 10।",
      },
      changed: [{ kind: "add", text: { en: "Gap = the sleep time", bn: "ফারাক = sleep-এর সময়" } }],
    },
  ],
  learn: [
    { text: { en: "How to check that k6 is installed", bn: "k6 ইনস্টল হয়েছে কীভাবে দেখবেন" }, step: 0 },
    { text: { en: "What an iteration is", bn: "iteration কী" }, step: 1 },
    { text: { en: "Why http_reqs equals 10", bn: "http_reqs কেন 10" }, step: 4 },
    { text: { en: "How to run a script with Docker", bn: "Docker দিয়ে স্ক্রিপ্ট কীভাবে চালাবেন" }, step: 6 },
    { text: { en: "Why iteration_duration is longer", bn: "iteration_duration কেন বেশি" }, step: 7 },
  ],
  recap: {
    en: "One iteration is one run of the default function: a request plus a sleep. So iteration_duration is longer than http_req_duration by about the sleep, while http_reqs stays 10.",
    bn: "একটা iteration মানে default function-এর একবার চলা: একটা অনুরোধ আর একটা sleep। তাই iteration_duration প্রায় sleep-এর সমান বেশি হয়, আর http_reqs থাকে 10।",
  },
};
