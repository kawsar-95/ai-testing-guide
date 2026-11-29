import type { VisualDef } from "./defs.ts";

/** The text of the "build a brief" visual. The numbers of the test cases are example numbers. */
export const DEF: VisualDef = {
  id: "prompting-brief",
  title: { en: "Build a brief, part by part", bn: "ব্রিফ বানান, অংশে অংশে" },
  promise: {
    en: "Add Role, Context, Task, Examples, Format, and Limits one at a time and watch the test-case output tighten.",
    bn: "Role, Context, Task, Examples, Format আর Limits একটা একটা করে যোগ করুন, আর দেখুন টেস্ট কেসের আউটপুট ক্রমে ঠিকঠাক হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "One-line ask", bn: "এক লাইনের অনুরোধ" },
      body: {
        en: "“Write tests for login” is a one-line ask. The model gives generic cases. Example numbers: 12 cases come back and about 2 are usable.",
        bn: "“Write tests for login” একটা এক লাইনের অনুরোধ। মডেল সাধারণ কেস দেয়। উদাহরণ সংখ্যা: 12টা কেস আসে, প্রায় 2টা কাজে লাগে।",
      },
      changed: [{ kind: "add", text: { en: "Generic text, few usable cases", bn: "সাধারণ লেখা, কাজের কেস কম" } }],
    },
    {
      title: { en: "Add a role", bn: "ভূমিকা যোগ করুন" },
      body: {
        en: "Tell the model who it acts as. One sentence is enough to focus its behavior and tone. The usable count is an example number.",
        bn: "মডেল কার ভূমিকায় কাজ করবে তা বলুন। এক বাক্যই তার আচরণ আর সুর ঠিক করতে যথেষ্ট। কাজের কেসের সংখ্যা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Role layer", bn: "Role স্তর" } }, { kind: "change", text: { en: "Tone: a tester's voice", bn: "সুর: টেস্টারের কথা" } }],
    },
    {
      title: { en: "Add context and why", bn: "প্রেক্ষাপট আর কারণ" },
      body: {
        en: "Say the product, the users, and why the task matters. The reason tells the model your goal, so it can aim its answer.",
        bn: "পণ্য, ব্যবহারকারী আর কাজটা কেন দরকার তা বলুন। কারণটা মডেলকে আপনার লক্ষ্য জানায়, তাই সে উত্তরের নিশানা ঠিক করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Context layer", bn: "Context স্তর" } }, { kind: "change", text: { en: "Cases aim at your goal", bn: "কেস লক্ষ্যের দিকে" } }],
    },
    {
      title: { en: "Add a numbered task", bn: "নম্বর দেওয়া কাজ" },
      body: {
        en: "Write the task as numbered steps. Use them when the order or the completeness of the steps matters.",
        bn: "কাজটা সংখ্যা দেওয়া ধাপে লিখুন। ধাপের ক্রম বা পূর্ণতা গুরুত্বপূর্ণ হলে এটা ব্যবহার করুন।",
      },
      changed: [{ kind: "add", text: { en: "Task layer", bn: "Task স্তর" } }, { kind: "change", text: { en: "Cases come as numbered steps", bn: "কেস সংখ্যা দেওয়া ধাপে" } }],
    },
    {
      title: { en: "Add 3 examples", bn: "3টা উদাহরণ যোগ করুন" },
      body: {
        en: "The Claude docs suggest 3 to 5 examples that are relevant and diverse, so they cover edge cases. The model copies your style. Edge cases are an example number.",
        bn: "Claude-এর ডকস 3 থেকে 5টা প্রাসঙ্গিক ও ভিন্ন উদাহরণের পরামর্শ দেয়, যাতে edge case ধরা পড়ে। মডেল আপনার ধরন নকল করে। এজ কেসের সংখ্যা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Examples layer: 3", bn: "Examples স্তর: 3" } }, { kind: "add", text: { en: "Edge cases appear", bn: "এজ কেস দেখা দেয়" } }],
    },
    {
      title: { en: "Add format and limits", bn: "ফরম্যাট আর সীমা" },
      body: {
        en: "Ask for a table with fixed columns: ID, step, data, expected result. Then allow “I don't know”, which can cut false information a lot.",
        bn: "নির্দিষ্ট কলামসহ টেবিল চান: ID, step, data, expected result। তারপর “I don't know” বলার অনুমতি দিন, এতে ভুল তথ্য অনেক কমতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Format and Limits layers", bn: "Format ও Limits স্তর" } }, { kind: "change", text: { en: "Output is a table", bn: "আউটপুট এখন টেবিল" } }],
    },
    {
      title: { en: "Break it: alike examples", bn: "ভাঙুন: একই উদাহরণ" },
      body: {
        en: "Now make all examples look the same. The model copies their pattern, also the parts you did not mean. Use the switch to compare. Lost cases are an example number.",
        bn: "এবার সব উদাহরণ একই রকম করুন। মডেল তাদের ধাঁচ নকল করে, যে অংশ আপনি চাননি সেটাও। সুইচ দিয়ে মিলিয়ে দেখুন। হারানো কেসের সংখ্যা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Examples all alike", bn: "সব উদাহরণ একই রকম" } }, { kind: "change", text: { en: "Edge cases drop to 0", bn: "এজ কেস নেমে 0" } }],
    },
  ],
  learn: [
    { text: { en: "The six parts of a brief", bn: "ব্রিফের ছয়টা অংশ" }, step: 5 },
    { text: { en: "Why a reason helps the model aim", bn: "কারণ বললে মডেল কেন নিশানা পায়" }, step: 2 },
    { text: { en: "Why to give 3 to 5 diverse examples", bn: "কেন 3 থেকে 5টা ভিন্ন উদাহরণ দিতে হয়" }, step: 4 },
    { text: { en: "What alike examples do to the output", bn: "একই রকম উদাহরণ আউটপুটে কী করে" }, step: 6 },
  ],
  recap: {
    en: "Each part of the brief makes the output tighter. Diverse examples bring edge cases. Examples that all look the same make the model copy one pattern. The case numbers are examples, not measured.",
    bn: "ব্রিফের প্রতিটা অংশ আউটপুট আরও ঠিকঠাক করে। ভিন্ন উদাহরণ edge case আনে। সব একই রকম উদাহরণ হলে মডেল একটা ধাঁচই নকল করে। কেসের সংখ্যাগুলো উদাহরণ, মাপা নয়।",
  },
};
