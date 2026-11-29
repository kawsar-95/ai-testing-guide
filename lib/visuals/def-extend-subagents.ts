import type { VisualDef } from "./defs.ts";

/** The text of the subagents visual. The token numbers are example numbers, not from the page. */
export const DEF: VisualDef = {
  id: "extend-subagents",
  title: { en: "Subagents work apart and report back", bn: "সাবএজেন্ট আলাদা কাজ করে, রিপোর্ট ফেরত দেয়" },
  promise: {
    en: "Send three qa-agents out in parallel and see only short reports reach the main chat.",
    bn: "তিনটা qa-agent সমান্তরালে পাঠান আর দেখুন main chat-এ শুধু ছোট রিপোর্ট পৌঁছায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A big task arrives", bn: "একটা বড় কাজ আসে" },
      body: {
        en: "In the main conversation you ask for bugs in three files: login.js, token.js and session.js. Reading all of them here would fill the main context.",
        bn: "main conversation-এ আপনি তিনটা ফাইলের bug খুঁজতে বলেন: login.js, token.js আর session.js। সব এখানে পড়লে main context ভরে যাবে।",
      },
      changed: [{ kind: "add", text: { en: "Main conversation with a task", bn: "কাজসহ main conversation" } }],
    },
    {
      title: { en: "One subagent per file", bn: "প্রতি ফাইলে একটা সাবএজেন্ট" },
      body: {
        en: "Ask for separate qa-agent subagents in parallel. The main conversation spawns them with the Agent tool. Use the slider to change how many.",
        bn: "আলাদা আলাদা qa-agent subagent সমান্তরালে চান। main conversation Agent টুল দিয়ে সেগুলো চালু করে। স্লাইডার দিয়ে সংখ্যা বদলান।",
      },
      changed: [{ kind: "add", text: { en: "qa-agents run in parallel", bn: "qa-agent সমান্তরালে চলে" } }],
    },
    {
      title: { en: "Each has its own context", bn: "প্রত্যেকের নিজের কনটেক্সট" },
      body: {
        en: "Each subagent reads its file in its own context window. These reads stay in the subagent's cube. The main context does not grow. Token numbers are example numbers.",
        bn: "প্রতিটি subagent নিজের context window-এ নিজের ফাইল পড়ে। এই পড়া subagent-এর কিউবেই থাকে। main context বাড়ে না। টোকেনের সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Reads stay in own context", bn: "পড়া নিজের কনটেক্সটে থাকে" } }],
    },
    {
      title: { en: "Short reports come back", bn: "ছোট রিপোর্ট ফেরে" },
      body: {
        en: "Each subagent sends back only a short report, 500 tokens in this example. The main context gets the reports, not the files. Compare the two bars.",
        bn: "প্রতিটি subagent শুধু একটা ছোট রিপোর্ট ফেরত দেয়, এই উদাহরণে 500 টোকেন। main context রিপোর্ট পায়, ফাইল নয়। দুটো বার মিলিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Reports of 500 tokens", bn: "500 টোকেনের রিপোর্ট" } }, { kind: "change", text: { en: "Main context grows a little", bn: "main context সামান্য বাড়ে" } }],
    },
    {
      title: { en: "Combine the findings", bn: "ফলাফল মেলানো" },
      body: {
        en: "Then combine the findings into one report. The main chat stays small and clear, and you can go on with the next task.",
        bn: "তারপর সব ফলাফল মিলিয়ে একটা রিপোর্ট হয়। main chat ছোট ও পরিষ্কার থাকে, আর আপনি পরের কাজে যেতে পারেন।",
      },
      changed: [{ kind: "add", text: { en: "One combined report", bn: "একটা মিলিত রিপোর্ট" } }],
    },
    {
      title: { en: "Nesting has a depth", bn: "নেস্টিংয়ের গভীরতা আছে" },
      body: {
        en: "If Agent is in a subagent's tools, it can spawn its own subagents. By default it can go three layers below the main conversation. The value 1 turns nesting off.",
        bn: "কোনো subagent-এর tools-এ Agent থাকলে সে নিজের subagent চালু করতে পারে। ডিফল্টে main conversation-এর তিন স্তর নিচ পর্যন্ত যায়। মান 1 দিলে নেস্টিং বন্ধ।",
      },
      changed: [{ kind: "add", text: { en: "3 layers below main", bn: "main-এর নিচে 3 স্তর" } }],
    },
    {
      title: { en: "Break it: pass 20", bn: "ভাঙুন: 20 পার করুন" },
      body: {
        en: "At most 20 subagents run at the same time. Move the slider to 21 or 22: the extra ones fail with Concurrent subagent limit reached.",
        bn: "একসাথে সর্বোচ্চ 20টি subagent চলে। স্লাইডার 21 বা 22-এ নিন: বাড়তিগুলো Concurrent subagent limit reached দিয়ে ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Limit of 20 at once", bn: "একসাথে 20-এর সীমা" } }, { kind: "change", text: { en: "Extra subagents fail", bn: "বাড়তি subagent ব্যর্থ" } }],
    },
  ],
  learn: [
    { text: { en: "A subagent works in its own context", bn: "subagent নিজের কনটেক্সটে কাজ করে" }, step: 2 },
    { text: { en: "Only a short report reaches the main chat", bn: "main chat-এ শুধু ছোট রিপোর্ট পৌঁছায়" }, step: 3 },
    { text: { en: "Nesting goes three layers deep by default", bn: "ডিফল্টে নেস্টিং তিন স্তর পর্যন্ত" }, step: 5 },
    { text: { en: "At most 20 subagents run at once", bn: "একসাথে সর্বোচ্চ 20টি subagent চলে" }, step: 6 },
  ],
  recap: {
    en: "Subagents read the files in their own contexts and send back short reports, so the main chat stays small. Up to 20 run at once. The token numbers are examples.",
    bn: "subagent নিজের কনটেক্সটে ফাইল পড়ে ছোট রিপোর্ট ফেরত দেয়, তাই main chat ছোট থাকে। একসাথে 20টি পর্যন্ত চলে। টোকেনের সংখ্যা উদাহরণ।",
  },
};
