import type { VisualDef } from "./defs.ts";

/** The text of the agent loop visual. The 5 tool turns and the tool names are example numbers. */
export const DEF: VisualDef = {
  id: "harness-agent-loop",
  title: { en: "The agent loop, turn by turn", bn: "এজেন্ট লুপ, টার্নে টার্নে" },
  promise: {
    en: "Watch the model ask for tools and the harness run them. Then move max_turns and see the loop end with an answer or with an error.",
    bn: "মডেলকে টুল চাইতে আর harness-কে তা চালাতে দেখুন। তারপর max_turns সরান আর দেখুন লুপ উত্তর দিয়ে শেষ হয় নাকি এরর দিয়ে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Request enters model", bn: "অনুরোধ মডেলে ঢোকে" },
      body: {
        en: "The user sends a request. The model reads it. The harness is the software around the model: it calls the model, runs the tools, and gives the results back.",
        bn: "ব্যবহারকারী একটা অনুরোধ পাঠায়। মডেল সেটা পড়ে। harness হলো মডেলের চারপাশের সফটওয়্যার: সে মডেলকে ডাকে, টুল চালায়, আর ফলাফল ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Request goes to the model", bn: "অনুরোধ যায় মডেলে" } }, { kind: "add", text: { en: "Turn track and limit", bn: "টার্ন ট্র্যাক আর সীমা" } }],
    },
    {
      title: { en: "Model asks for a tool", bn: "মডেল একটা টুল চায়" },
      body: {
        en: "The model does not answer yet. It asks for a tool, for example read_file. A model alone cannot open a file, so it needs the harness.",
        bn: "মডেল এখনই উত্তর দেয় না। সে একটা টুল চায়, যেমন read_file। মডেল একা ফাইল খুলতে পারে না, তাই তার harness লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Tool call: read_file (example)", bn: "টুল কল: read_file (উদাহরণ)" } }],
    },
    {
      title: { en: "Harness runs it", bn: "Harness টুল চালায়" },
      body: {
        en: "The harness runs the tool. The harness decides which tools the model has. Here the model has tools such as read_file, and the harness runs one of them.",
        bn: "harness টুলটা চালায়। মডেলের কোন কোন টুল থাকবে, তা harness ঠিক করে। এখানে read_file-এর মতো টুল আছে, আর harness তার একটা চালায়।",
      },
      changed: [{ kind: "change", text: { en: "Harness is now working", bn: "Harness এখন কাজ করছে" } }],
    },
    {
      title: { en: "Result goes back", bn: "ফলাফল ফেরত যায়" },
      body: {
        en: "The harness gives the tool result back to the model. Each set of tool results feeds back for the next decision. One turn with a tool call is now done.",
        bn: "harness টুলের ফলাফল মডেলকে ফেরত দেয়। প্রতিটা ফলাফল পরের সিদ্ধান্তের জন্য মডেলের কাছে যায়। টুল কলসহ একটা টার্ন এখন শেষ।",
      },
      changed: [{ kind: "add", text: { en: "Tool result back to the model", bn: "টুলের ফলাফল মডেলে ফেরত" } }, { kind: "change", text: { en: "Turn 1 is full", bn: "টার্ন 1 ভরা" } }],
    },
    {
      title: { en: "The loop repeats", bn: "লুপ আবার ঘোরে" },
      body: {
        en: "The model decides again and may ask for another tool. Each turn with tool calls counts. In this example the task needs 5 tool turns (example numbers).",
        bn: "মডেল আবার সিদ্ধান্ত নেয় আর আরেকটা টুল চাইতে পারে। টুল কলসহ প্রতিটা টার্ন গোনা হয়। এই উদাহরণে কাজটায় 5টা টুল টার্ন লাগে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Tool turns count up", bn: "টুল টার্ন বাড়ে" } }, { kind: "add", text: { en: "Example: 5 tool turns", bn: "উদাহরণ: 5টা টুল টার্ন" } }],
    },
    {
      title: { en: "Answer or limit", bn: "উত্তর বা সীমা" },
      body: {
        en: "The loop ends when the model answers with no tool call. That reply is one more turn, so this example needs 6 turns. With max_turns below 6, the loop stops first.",
        bn: "মডেল টুল না চেয়ে উত্তর দিলে লুপ শেষ হয়। ওই উত্তর আরও একটা টার্ন, তাই এই উদাহরণে 6 টার্ন লাগে। max_turns 6-এর কম হলে লুপ আগেই থামে।",
      },
      changed: [{ kind: "add", text: { en: "Final answer, or a locked turn", bn: "চূড়ান্ত উত্তর, বা বন্ধ টার্ন" } }],
    },
    {
      title: { en: "Check the subtype", bn: "subtype দেখুন" },
      body: {
        en: "The SDK returns a ResultMessage. With enough turns the subtype is success and it has the result. With too few it is error_max_turns. Check the subtype before you read result.",
        bn: "SDK একটা ResultMessage দেয়। যথেষ্ট টার্ন থাকলে subtype হয় success আর তাতে result থাকে। কম থাকলে হয় error_max_turns। result পড়ার আগে subtype দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "ResultMessage subtype", bn: "ResultMessage-এর subtype" } }],
    },
    {
      title: { en: "Esc stops it", bn: "Esc থামায়" },
      body: {
        en: "A person can stop the loop too. In Claude Code, Esc cancels the running tool call, and Claude waits for the next instruction.",
        bn: "মানুষও লুপ থামাতে পারে। Claude Code-এ Esc চলমান টুল কল বাতিল করে, আর Claude পরের নির্দেশের জন্য অপেক্ষা করে।",
      },
      changed: [{ kind: "change", text: { en: "Tool call canceled by Esc", bn: "Esc দিয়ে টুল কল বাতিল" } }, { kind: "add", text: { en: "Claude waits for you", bn: "Claude আপনার জন্য অপেক্ষা করে" } }],
    },
  ],
  learn: [
    { text: { en: "What a harness does around the model", bn: "মডেলের চারপাশে harness কী করে" }, step: 2 },
    { text: { en: "How the loop runs: call, tool, result", bn: "লুপ কীভাবে চলে: কল, টুল, ফলাফল" }, step: 3 },
    { text: { en: "How max_turns counts the final reply", bn: "max_turns কীভাবে শেষ উত্তরকে গোনে" }, step: 5 },
    { text: { en: "Why you check the subtype first", bn: "কেন আগে subtype দেখতে হয়" }, step: 6 },
    { text: { en: "How a person stops the loop", bn: "মানুষ কীভাবে লুপ থামায়" }, step: 7 },
  ],
  recap: {
    en: "The harness calls the model, runs its tools, and gives the results back. The loop ends with an answer, with a limit (error_max_turns), or with Esc. The 5 tool turns are example numbers.",
    bn: "harness মডেলকে ডাকে, তার টুল চালায়, আর ফলাফল ফেরত দেয়। লুপ শেষ হয় উত্তর দিয়ে, সীমা (error_max_turns) দিয়ে, বা Esc দিয়ে। 5টা টুল টার্ন উদাহরণ সংখ্যা।",
  },
};
