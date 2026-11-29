import type { VisualDef } from "./defs.ts";

/** The text of the tool-calling visual. The ids, the key 123, "1 in 10" and the limit 3 are example numbers. */
export const DEF: VisualDef = {
  id: "tool-calling",
  title: { en: "The tool-calling round trip", bn: "টুল কলিংয়ের আসা-যাওয়া" },
  promise: {
    en: "Follow one request through tool_use, your code, tool_result and the final answer, then break it with a bad input.",
    bn: "একটা অনুরোধ tool_use, আপনার কোড, tool_result আর চূড়ান্ত উত্তরের ভেতর দিয়ে অনুসরণ করুন, তারপর ভুল ইনপুট দিয়ে ভাঙুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Send the tools list", bn: "টুলের তালিকা পাঠান" },
      body: {
        en: "Your code sends the question and a tools list. Each tool has a name, a description and an input_schema. Here there is one tool: jira_get_issue.",
        bn: "আপনার কোড প্রশ্ন আর টুলের তালিকা পাঠায়। প্রতিটা টুলের একটা name, description আর input_schema থাকে। এখানে একটাই টুল: jira_get_issue।",
      },
      changed: [{ kind: "add", text: { en: "Request with a tools list", bn: "tools তালিকাসহ অনুরোধ" } }],
    },
    {
      title: { en: "Model stops: tool_use", bn: "মডেল থামে: tool_use" },
      body: {
        en: "The model does not run anything. It answers with stop_reason tool_use and a tool_use block: an id, a name and an input. The id toolu_01 is an example.",
        bn: "মডেল নিজে কিছু চালায় না। সে stop_reason tool_use আর একটা tool_use ব্লক দিয়ে উত্তর দেয়: একটা id, একটা name আর একটা input। id toolu_01 একটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "tool_use block with an id", bn: "id সহ tool_use ব্লক" } }, { kind: "change", text: { en: "stop_reason: tool_use", bn: "stop_reason হলো tool_use" } }],
    },
    {
      title: { en: "Your code runs it", bn: "আপনার কোড চালায়" },
      body: {
        en: "Your code reads the input and runs its own function, get_issue. The model waits. A client tool always runs in your application, never in the model.",
        bn: "আপনার কোড input পড়ে আর নিজের ফাংশন get_issue চালায়। মডেল অপেক্ষা করে। client tool সবসময় আপনার অ্যাপে চলে, মডেলে নয়।",
      },
      changed: [{ kind: "add", text: { en: "get_issue runs in your code", bn: "get_issue আপনার কোডে চলে" } }],
    },
    {
      title: { en: "tool_result, same id", bn: "tool_result, একই id" },
      body: {
        en: "Your code sends a tool_result block with the same tool_use_id. It must come right after the tool_use message. The ids match, so the model knows which call this answers.",
        bn: "আপনার কোড একই tool_use_id সহ একটা tool_result ব্লক পাঠায়। এটা tool_use মেসেজের ঠিক পরেই আসতে হবে। id মেলে, তাই মডেল জানে এটা কোন কলের উত্তর।",
      },
      changed: [{ kind: "add", text: { en: "tool_result block", bn: "tool_result ব্লক" } }, { kind: "add", text: { en: "Id match: same tool_use_id", bn: "id মেলা: একই tool_use_id" } }],
    },
    {
      title: { en: "Final answer", bn: "চূড়ান্ত উত্তর" },
      body: {
        en: "The model uses the result and writes the answer. Now stop_reason is end_turn, and the loop ends. Your code passes the answer to the tester.",
        bn: "মডেল ফলাফল ব্যবহার করে উত্তর লেখে। এবার stop_reason হলো end_turn, আর লুপ শেষ। আপনার কোড উত্তরটা টেস্টারকে দেয়।",
      },
      changed: [{ kind: "change", text: { en: "stop_reason: end_turn", bn: "stop_reason হলো end_turn" } }, { kind: "add", text: { en: "Final answer to the tester", bn: "টেস্টারের কাছে চূড়ান্ত উত্তর" } }],
    },
    {
      title: { en: "Break it: wrong type", bn: "ভাঙুন: ভুল টাইপ" },
      body: {
        en: "Try a bad input with the switch. With strict mode off, the model can send the wrong type, here 123 and not \"QA-123\". The code breaks. Example: 1 call in 10.",
        bn: "সুইচ দিয়ে ভুল ইনপুট চেষ্টা করুন। strict মোড বন্ধ থাকলে মডেল ভুল টাইপ পাঠাতে পারে, এখানে \"QA-123\"-এর বদলে 123। কোড ভাঙে। উদাহরণ: ১০টার মধ্যে ১টা কল।",
      },
      changed: [{ kind: "change", text: { en: "Input: 123, not a string", bn: "ইনপুট: 123, স্ট্রিং নয়" } }, { kind: "change", text: { en: "Schema valid: no", bn: "স্কিমা ঠিক: না" } }],
    },
    {
      title: { en: "Strict blocks bad shape", bn: "strict ভুল আকার আটকায়" },
      body: {
        en: "With strict: true the input always matches the schema, so the shape error is gone. But strict checks shape only. Does this user have access to QA-123? Your code must check.",
        bn: "strict: true দিলে input সবসময় স্কিমার সঙ্গে মেলে, তাই আকারের ভুল থাকে না। কিন্তু strict শুধু আকার দেখে। এই ইউজার কি QA-123 দেখতে পারেন? আপনার কোডকেই যাচাই করতে হবে।",
      },
      changed: [{ kind: "change", text: { en: "Strict on: shape always fits", bn: "strict চালু: আকার সবসময় মেলে" } }, { kind: "add", text: { en: "Meaning: your code checks", bn: "অর্থ: আপনার কোড যাচাই করে" } }],
    },
    {
      title: { en: "Tool error and retry", bn: "টুল এরর ও আবার চেষ্টা" },
      body: {
        en: "If the tool fails, send is_error: true with a clear message. Claude might call again with a corrected tool_use. Limit the retries of your loop: here the limit is 3 (example).",
        bn: "টুল ব্যর্থ হলে পরিষ্কার মেসেজসহ is_error: true পাঠান। Claude সংশোধিত tool_use দিয়ে আবার কল করতে পারে। লুপের আবার চেষ্টা সীমিত করুন: এখানে সীমা 3 (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "tool_result with is_error: true", bn: "is_error: true সহ tool_result" } }, { kind: "add", text: { en: "Retries used out of 3", bn: "3-এর মধ্যে ব্যবহৃত চেষ্টা" } }],
    },
  ],
  learn: [
    { text: { en: "The model asks, your code runs", bn: "মডেল চায়, আপনার কোড চালায়" }, step: 2 },
    { text: { en: "Why tool_result needs the same id", bn: "tool_result-এ কেন একই id লাগে" }, step: 3 },
    { text: { en: "What strict mode does, and does not", bn: "strict মোড কী করে, আর কী করে না" }, step: 6 },
    { text: { en: "How is_error and a retry limit work", bn: "is_error আর আবার চেষ্টার সীমা কীভাবে কাজ করে" }, step: 7 },
  ],
  recap: {
    en: "The model only asks; your code runs the tool and answers with the same id. Strict mode fixes the shape, not the meaning. Limit the retries. The ids, 1 in 10 and the limit 3 are examples.",
    bn: "মডেল শুধু চায়; আপনার কোড টুল চালায় আর একই id দিয়ে উত্তর দেয়। strict মোড আকার ঠিক করে, অর্থ নয়। আবার চেষ্টা সীমিত করুন। id, ১০টায় ১টা আর সীমা 3 উদাহরণ।",
  },
};
