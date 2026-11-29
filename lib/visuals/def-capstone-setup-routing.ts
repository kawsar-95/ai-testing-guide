import type { VisualDef } from "./defs.ts";

/** The text of the capstone-setup-routing visual. */
export const DEF: VisualDef = {
  id: "capstone-setup-routing",
  title: { en: "The agent routes a question to one of three nodes", bn: "এজেন্ট একটা প্রশ্নকে তিনটা node-এর একটায় পাঠায়" },
  promise: {
    en: "Send four questions and watch route() pick search_docs, check_order or escalate, including a follow-up that reuses an order id.",
    bn: "চারটা প্রশ্ন পাঠান আর দেখুন route() কীভাবে search_docs, check_order বা escalate বেছে নেয়, যার মধ্যে একটা ফলো-আপ আগের order id আবার ব্যবহার করে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Question enters route()", bn: "প্রশ্ন route()-এ ঢোকে" },
      body: {
        en: "The agent reads the question first. Then route() sends it to one of three nodes with a conditional edge. The state holds no order_id yet.",
        bn: "এজেন্ট আগে প্রশ্নটা পড়ে। তারপর route() একটা conditional edge দিয়ে তিনটা node-এর একটায় পাঠায়। state-এ এখনও কোনো order_id নেই।",
      },
      changed: [{ kind: "add", text: { en: "Agent, three nodes, empty state", bn: "এজেন্ট, তিন node, খালি state" } }],
    },
    {
      title: { en: "Return policy: search_docs", bn: "রিটার্ন নীতি: search_docs" },
      body: {
        en: "The question has no handoff phrase and no order. So route() falls through to its last line and returns search_docs.",
        bn: "প্রশ্নে কোনো handoff বাক্য বা order নেই। তাই route() শেষ লাইনে পৌঁছে search_docs ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "route() returns search_docs", bn: "route() ফেরত দেয় search_docs" } }],
    },
    {
      title: { en: "Three collections merged", bn: "তিনটা collection মেশানো" },
      body: {
        en: "search_docs queries the knowledge base, product docs and FAQ. Each gives n_results=3 chunks. Merged, that is 3 × 3 = 9 chunks.",
        bn: "search_docs knowledge base, product docs আর FAQ-এ query করে। প্রতিটা n_results=3 চাঙ্ক দেয়। মেশালে হয় 3 × 3 = 9 চাঙ্ক।",
      },
      changed: [{ kind: "add", text: { en: "3 collections × 3 = 9 chunks", bn: "3 collection × 3 = 9 চাঙ্ক" } }],
    },
    {
      title: { en: "Order #4821: check_order", bn: "অর্ডার #4821: check_order" },
      body: {
        en: "“Where is order #4821?” has the word order and an id. route() returns check_order. The mock tool is called once and the call is logged in tool_calls.",
        bn: "“Where is order #4821?”-এ order শব্দ আর একটা id আছে। route() ফেরত দেয় check_order। mock tool একবার কল হয় আর কলটা tool_calls-এ লগ হয়।",
      },
      changed: [{ kind: "change", text: { en: "route() returns check_order", bn: "route() ফেরত দেয় check_order" } }, { kind: "add", text: { en: "tool_calls: 1", bn: "tool_calls: ১টি" } }],
    },
    {
      title: { en: "order_id saved in state", bn: "state-এ order_id সেভ" },
      body: {
        en: "check_order_node returns the id it used. The state now remembers order_id 4821 across turns. This is the memory the next question can use.",
        bn: "check_order_node যে id ব্যবহার করেছে তা ফেরত দেয়। state এখন turn জুড়ে order_id 4821 মনে রাখে। পরের প্রশ্ন এই স্মৃতি ব্যবহার করতে পারে।",
      },
      changed: [{ kind: "change", text: { en: "order_id: 4821 in state", bn: "state-এ order_id: 4821" } }],
    },
    {
      title: { en: "Follow-up reuses the id", bn: "ফলো-আপ id আবার ব্যবহার করে" },
      body: {
        en: "“What is the status of my order?” (example question) has no number. With the id kept, route() still returns check_order. Clear the memory and it falls to search_docs.",
        bn: "“What is the status of my order?” (উদাহরণ প্রশ্ন)-এ কোনো নম্বর নেই। id রাখা থাকলে route() তবু check_order ফেরত দেয়। স্মৃতি মুছলে সে search_docs-এ পড়ে।",
      },
      changed: [{ kind: "change", text: { en: "Kept id: check_order again", bn: "id থাকলে: আবার check_order" } }, { kind: "change", text: { en: "Cleared: search_docs", bn: "মুছলে: search_docs" } }],
    },
    {
      title: { en: "Manager request: escalate", bn: "ম্যানেজার চাওয়া: escalate" },
      body: {
        en: "“speak to a manager” is a handoff phrase. route() checks it first, so it returns escalate before any other rule. The handoff must carry the conversation so far.",
        bn: "“speak to a manager” একটা handoff বাক্য। route() এটা সবার আগে দেখে, তাই অন্য নিয়মের আগেই escalate ফেরত দেয়। handoff-এ এ পর্যন্ত কথোপকথন যেতে হবে।",
      },
      changed: [{ kind: "change", text: { en: "route() returns escalate", bn: "route() ফেরত দেয় escalate" } }],
    },
    {
      title: { en: "Break it: sources disagree", bn: "ভাঙুন: উৎস একমত নয়" },
      body: {
        en: "Back in search_docs, two merged collections can disagree. Example numbers: the knowledge base says 30 days, the FAQ says 14. Test this on purpose.",
        bn: "আবার search_docs-এ, মেশানো দুটো collection একমত নাও হতে পারে। উদাহরণ সংখ্যা: knowledge base বলে 30 days, FAQ বলে 14। ইচ্ছা করে এটা টেস্ট করুন।",
      },
      changed: [{ kind: "add", text: { en: "Two sources disagree (example)", bn: "দুই উৎস একমত নয় (উদাহরণ)" } }],
    },
  ],
  learn: [
    { text: { en: "route() picks one of three nodes", bn: "route() তিনটা node-এর একটা বাছে" }, step: 1 },
    { text: { en: "Multi-source retrieval merges 3 × 3 chunks", bn: "Multi-source retrieval 3 × 3 চাঙ্ক মেশায়" }, step: 2 },
    { text: { en: "State remembers order_id across turns", bn: "state turn জুড়ে order_id মনে রাখে" }, step: 4 },
    { text: { en: "A handoff phrase escalates first", bn: "handoff বাক্য সবার আগে escalate করে" }, step: 6 },
    { text: { en: "Merged sources can disagree", bn: "মেশানো উৎস একমত নাও হতে পারে" }, step: 7 },
  ],
  recap: {
    en: "route() is a short chain of rules: handoff phrase, order and id, saved id, else search_docs. Test the choice itself, the memory and the source conflict, not only the answer.",
    bn: "route() কয়েকটা নিয়মের ছোট শৃঙ্খল: handoff বাক্য, order ও id, সেভ করা id, নইলে search_docs। শুধু উত্তর নয়, বেছে নেওয়া, স্মৃতি আর উৎসের দ্বন্দ্বও টেস্ট করুন।",
  },
};
