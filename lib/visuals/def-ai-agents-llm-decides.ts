import type { VisualDef } from "./defs.ts";

/** The text of the "The LLM Decides" visual. The pass counts are example numbers. */
export const DEF: VisualDef = {
  id: "ai-agents-llm-decides",
  title: { en: "Same question, 50 runs", bn: "একই প্রশ্ন, 50 বার চালানো" },
  promise: {
    en: "See tool_choice and stop_reason change what the model does, and why one run is never enough.",
    bn: "দেখুন tool_choice আর stop_reason কীভাবে model-এর কাজ বদলায়, আর কেন একটা run কখনোই যথেষ্ট নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Question and tool", bn: "প্রশ্ন আর টুল" },
      body: {
        en: "A tester asks: “Is the login service on staging up?” The model gets the question and one tool, http_get. tool_choice is auto, so the model decides.",
        bn: "একজন টেস্টার জিজ্ঞেস করে: “staging-এ login service চালু আছে কি?” Model প্রশ্ন আর একটা tool পায়: http_get। tool_choice হলো auto, তাই model নিজে ঠিক করে।",
      },
      changed: [{ kind: "add", text: { en: "Question and http_get tool", bn: "প্রশ্ন আর http_get tool" } }, { kind: "add", text: { en: "tool_choice: auto", bn: "tool_choice হলো auto" } }],
    },
    {
      title: { en: "Model picks tool_use", bn: "Model বাছে tool_use" },
      body: {
        en: "The model asks for http_get on the health page. It does not run the tool. The stop_reason is tool_use, so your code must run it.",
        bn: "Model health page-এর জন্য http_get চায়। সে নিজে tool চালায় না। stop_reason হলো tool_use, তাই আপনার কোডকে এটা চালাতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: tool_use", bn: "stop_reason হলো tool_use" } }],
    },
    {
      title: { en: "Result back, end_turn", bn: "ফল ফেরত, end_turn" },
      body: {
        en: "Your code runs the request and sends back a tool_result: 200 OK. The model answers with no tool call. The stop_reason is end_turn, so the loop ends.",
        bn: "আপনার কোড অনুরোধ চালায় আর tool_result ফেরত পাঠায়: 200 OK। Model কোনো tool call ছাড়া উত্তর দেয়। stop_reason হলো end_turn, তাই loop শেষ হয়।",
      },
      changed: [{ kind: "change", text: { en: "stop_reason: end_turn", bn: "stop_reason হলো end_turn" } }, { kind: "add", text: { en: "tool_result: 200 OK", bn: "tool_result এসেছে: 200 OK" } }],
    },
    {
      title: { en: "Run it 50 times", bn: "50 বার চালান" },
      body: {
        en: "Now send the same question 50 times. Each cell is one run. Use the slider to change how many runs you look at. The run counts here are example numbers.",
        bn: "এবার একই প্রশ্ন 50 বার পাঠান। প্রতিটা ঘর একটা run। স্লাইডার দিয়ে কয়টা run দেখবেন তা বদলান। এখানকার run-এর সংখ্যা উদাহরণ (example numbers)।",
      },
      changed: [{ kind: "add", text: { en: "A row of 50 runs", bn: "50টা run-এর সারি" } }],
    },
    {
      title: { en: "Rate, not one run", bn: "একটা run নয়, হার" },
      body: {
        en: "With 1 run, the pass rate looks perfect: 1 / 1. With 50 runs, 46 pass (example numbers). The same input can give a different output, even at temperature 0.",
        bn: "1টা run-এ pass rate নিখুঁত দেখায়: 1 / 1। 50টা run-এ 46টা পাস করে (example numbers)। Temperature 0 হলেও একই input ভিন্ন output দিতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Pass rate bar: 46 / 50", bn: "Pass rate বার: 46 / 50" } }, { kind: "change", text: { en: "4 runs differ", bn: "4টা run আলাদা" } }],
    },
    {
      title: { en: "Missing value: it guesses", bn: "value নেই: অনুমান" },
      body: {
        en: "Ask only “Is login up?” with no environment. The model may ask for it, or it may guess. Here it guesses a production URL and calls the tool.",
        bn: "শুধু “login চালু আছে?” জিজ্ঞেস করুন, কোনো environment ছাড়া। Model সেটা জিজ্ঞেস করতে পারে, বা অনুমান করতে পারে। এখানে সে production URL অনুমান করে tool চালায়।",
      },
      changed: [{ kind: "add", text: { en: "No environment given", bn: "environment দেওয়া নেই" } }, { kind: "change", text: { en: "Guessed a production URL", bn: "production URL অনুমান" } }],
    },
    {
      title: { en: "System prompt steers", bn: "system prompt পথ দেখায়" },
      body: {
        en: "The team adds “Ask for the environment if it is not given.” The system prompt steers when the model uses a tool. Now it asks the user and stops with end_turn.",
        bn: "টিম যোগ করে: “environment না দিলে জিজ্ঞেস করো।” System prompt ঠিক করে model কখন tool ব্যবহার করবে। এখন সে ব্যবহারকারীকে জিজ্ঞেস করে আর end_turn দিয়ে থামে।",
      },
      changed: [{ kind: "add", text: { en: "System prompt rule", bn: "system prompt-এর নিয়ম" } }, { kind: "change", text: { en: "Model asks, no tool call", bn: "Model জিজ্ঞেস করে, tool call নেই" } }],
    },
    {
      title: { en: "Break: forced tool, 400", bn: "ভাঙা: জোর করা tool, 400" },
      body: {
        en: "tool_choice any or tool forces a tool call. Some new models, such as Claude Opus 5.5 and Claude Sonnet 5.5, return a 400 error. Your app must handle it.",
        bn: "tool_choice any বা tool একটা tool call জোর করে। কিছু নতুন model, যেমন Claude Opus 5.5 আর Claude Sonnet 5.5, একটা 400 error দেয়। আপনার app-কে এটা সামলাতে হবে।",
      },
      changed: [{ kind: "change", text: { en: "tool_choice: any", bn: "tool_choice হলো any" } }, { kind: "add", text: { en: "400 error", bn: "400 এরর" } }],
    },
  ],
  learn: [
    { text: { en: "What stop_reason tells your code", bn: "stop_reason আপনার কোডকে কী বলে" }, step: 1 },
    { text: { en: "Why the model only asks, your code runs the tool", bn: "কেন model শুধু চায়, tool চালায় আপনার কোড" }, step: 1 },
    { text: { en: "Why a tester sets a pass rate over many runs", bn: "কেন টেস্টার অনেক run-এ pass rate ঠিক করে" }, step: 4 },
    { text: { en: "How the system prompt steers a guess", bn: "system prompt কীভাবে অনুমান বদলায়" }, step: 6 },
    { text: { en: "What tool_choice does, and the 400 error", bn: "tool_choice কী করে, আর 400 error" }, step: 7 },
  ],
  recap: {
    en: "The model chooses on each turn, and stop_reason shows the choice. One run can look fine, so test with many runs and a pass rate. The pass counts here are examples.",
    bn: "Model প্রতি turn-এ বাছে, আর stop_reason সেই বাছাই দেখায়। একটা run ঠিক দেখাতে পারে, তাই অনেক run আর pass rate দিয়ে টেস্ট করুন। এখানকার pass-এর সংখ্যা উদাহরণ।",
  },
};
