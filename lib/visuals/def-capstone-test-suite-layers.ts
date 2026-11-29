import type { VisualDef } from "./defs.ts";

/** The text of the capstone test-suite visual. Counting five targets as five layers is an example. */
export const DEF: VisualDef = {
  id: "capstone-test-suite-layers",
  title: { en: "Which test suite covers which layer", bn: "কোন টেস্ট সুট কোন লেয়ার কভার করে" },
  promise: {
    en: "Switch five suites on one by one, see which part of the agent each covers, then drop multi-turn and find the gap.",
    bn: "পাঁচটা সুট একে একে চালু করুন, দেখুন প্রতিটা এজেন্টের কোন অংশ কভার করে, তারপর multi-turn বাদ দিয়ে ফাঁকটা খুঁজুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Five bare layers", bn: "পাঁচটা খালি লেয়ার" },
      body: {
        en: "Each suite targets a different layer of the agent from the setup session. Here the five targets are drawn as five layers (example count). With no suite on, nothing is covered.",
        bn: "প্রতিটা সুট সেটআপ সেশনের এজেন্টের একটা আলাদা লেয়ার লক্ষ্য করে। এখানে পাঁচটা লক্ষ্যকে পাঁচ লেয়ার হিসেবে আঁকা হয়েছে (নমুনা সংখ্যা)। কোনো সুট চালু না থাকলে কিছুই কভার হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Five layers, none covered", bn: "পাঁচ লেয়ার, কোনোটা কভার নয়" } }],
    },
    {
      title: { en: "Ragas: search_docs", bn: "Ragas: search_docs শাখা" },
      body: {
        en: "The Ragas eval runs 50+ cases over four metrics. It targets the search_docs branch and answer quality.",
        bn: "Ragas ইভ্যাল চারটা মেট্রিকে ৫০+ কেস চালায়। এর লক্ষ্য search_docs শাখা আর উত্তরের মান।",
      },
      changed: [{ kind: "add", text: { en: "Ragas covers search_docs", bn: "Ragas কভার করে search_docs" } }, { kind: "add", text: { en: "Ragas cases: 50+", bn: "Ragas কেস: 50+" } }],
    },
    {
      title: { en: "Decision tests", bn: "ডিসিশন টেস্ট" },
      body: {
        en: "Agent decision tests reuse the routing-test pattern. They check that the agent picks the right branch in route() and the right tool arguments.",
        bn: "এজেন্ট ডিসিশন টেস্ট routing-test প্যাটার্ন আবার ব্যবহার করে। এগুলো দেখে এজেন্ট route()-এ সঠিক শাখা আর সঠিক tool argument বেছেছে কিনা।",
      },
      changed: [{ kind: "add", text: { en: "Decision tests cover route()", bn: "ডিসিশন টেস্ট কভার করে route()" } }],
    },
    {
      title: { en: "Multi-turn tests", bn: "মাল্টি-টার্ন টেস্ট" },
      body: {
        en: "Multi-turn tests run the whole graph over several turns. They catch state bugs: does the agent remember an order id mentioned two turns ago? This bug is now caught.",
        bn: "মাল্টি-টার্ন টেস্ট পুরো graph-কে কয়েক টার্ন ধরে চালায়। এগুলো state-এর বাগ ধরে: দুই টার্ন আগের order id কি এজেন্ট মনে রাখে? এই বাগ এখন ধরা পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Multi-turn covers the graph", bn: "মাল্টি-টার্ন কভার করে graph" } }, { kind: "add", text: { en: "Order id bug: caught", bn: "order id বাগ: ধরা পড়ে" } }],
    },
    {
      title: { en: "DSPy adds breadth", bn: "DSPy বাড়ায় পরিধি" },
      body: {
        en: "A dspy.Predict signature drafts question and answer pairs from a knowledge source. The cases are generated, not written by hand, so coverage grows wider.",
        bn: "একটা dspy.Predict signature একটা knowledge source থেকে প্রশ্ন-উত্তর জোড়ার খসড়া বানায়। কেসগুলো হাতে লেখা নয়, তৈরি করা, তাই কভারেজ আরও বড় হয়।",
      },
      changed: [{ kind: "add", text: { en: "DSPy covers breadth", bn: "DSPy কভার করে পরিধি" } }],
    },
    {
      title: { en: "Giskard scan", bn: "Giskard স্ক্যান" },
      body: {
        en: "The Giskard scan reaches every branch, for security. The course asks for 40+ attack probes, so set max_scenarios and record how many ran. All five layers are covered.",
        bn: "Giskard স্ক্যান নিরাপত্তার জন্য প্রতিটা শাখায় পৌঁছায়। কোর্স 40+ attack probe চায়, তাই max_scenarios সেট করুন আর কয়টা চলল লিখে রাখুন। পাঁচ লেয়ারই কভার হয়।",
      },
      changed: [{ kind: "add", text: { en: "Giskard probes: 40+", bn: "Giskard প্রোব: 40+" } }, { kind: "change", text: { en: "All five layers covered", bn: "পাঁচ লেয়ারই কভার" } }],
    },
    {
      title: { en: "Drop multi-turn", bn: "মাল্টি-টার্ন বাদ দিন" },
      body: {
        en: "Remove the multi-turn suite. The graph layer now has no test. A bug where the agent forgets the order id from two turns ago is caught by nothing.",
        bn: "মাল্টি-টার্ন সুট সরিয়ে দিন। graph লেয়ারে এখন কোনো টেস্ট নেই। এজেন্ট দুই টার্ন আগের order id ভুলে গেলে সেই বাগ কেউ ধরে না।",
      },
      changed: [{ kind: "change", text: { en: "Graph layer: no test", bn: "graph লেয়ার: টেস্ট নেই" } }, { kind: "change", text: { en: "Order id bug: not caught", bn: "order id বাগ: ধরা পড়ে না" } }],
    },
  ],
  learn: [
    { text: { en: "Which suite targets which layer", bn: "কোন সুট কোন লেয়ার লক্ষ্য করে" }, step: 5 },
    { text: { en: "What multi-turn tests catch", bn: "মাল্টি-টার্ন টেস্ট কী ধরে" }, step: 3 },
    { text: { en: "Why DSPy cases give breadth", bn: "DSPy কেস কেন পরিধি দেয়" }, step: 4 },
    { text: { en: "What is lost without one suite", bn: "একটা সুট না থাকলে কী হারায়" }, step: 6 },
  ],
  recap: {
    en: "Each suite covers its own layer. Drop one and its layer has no test: without multi-turn, a forgotten order id is caught by nothing. The layer count is an example.",
    bn: "প্রতিটা সুট নিজের লেয়ার কভার করে। একটা বাদ দিলে তার লেয়ারে কোনো টেস্ট থাকে না: multi-turn ছাড়া ভুলে যাওয়া order id কেউ ধরে না। লেয়ারের সংখ্যা নমুনা।",
  },
};
