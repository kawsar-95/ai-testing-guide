import type { VisualDef } from "./defs.ts";

/** The text of the skills visual. Line counts are example numbers. */
export const DEF: VisualDef = {
  id: "extend-skills",
  title: { en: "A skill loads only when it is used", bn: "স্কিল ব্যবহার হলেই তবে লোড হয়" },
  promise: {
    en: "Watch skill descriptions sit in context at the start, and the full SKILL.md load only on use.",
    bn: "শুরুতে স্কিলের বিবরণ কনটেক্সটে থাকে, আর পুরো SKILL.md লোড হয় শুধু ব্যবহারের সময়। নিজে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Descriptions load at start", bn: "শুরুতে শুধু বিবরণ লোড হয়" },
      body: {
        en: "A session starts with three skills. By default, only each description is in context, one line each (example numbers). The full SKILL.md bodies are not loaded.",
        bn: "সেশন শুরু হয় তিনটা স্কিল নিয়ে। ডিফল্টে শুধু প্রতিটার বিবরণ কনটেক্সটে থাকে, একটা করে লাইন (নমুনা সংখ্যা)। পুরো SKILL.md বডি লোড হয় না।",
      },
      changed: [
        { kind: "add", text: { en: "3 descriptions in context", bn: "কনটেক্সটে ৩টা বিবরণ" } },
        { kind: "add", text: { en: "0 bodies loaded", bn: "কোনো বডি লোড হয়নি" } },
      ],
    },
    {
      title: { en: "Ask for a bug hunt", bn: "বাগ খোঁজার অনুরোধ" },
      body: {
        en: "You ask for bugs in checkout.js. Claude uses a skill when it is relevant, or you start one yourself with /skill-name. Use the switch to try both ways.",
        bn: "আপনি checkout.js-এ বাগ খুঁজতে বলেন। প্রাসঙ্গিক হলে Claude স্কিল ব্যবহার করে, অথবা আপনি /skill-name দিয়ে নিজে চালান। সুইচ দিয়ে দুটোই দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Your request reaches Claude", bn: "আপনার অনুরোধ Claude-এর কাছে যায়" } }],
    },
    {
      title: { en: "The skill is picked", bn: "স্কিল বাছাই হয়" },
      body: {
        en: "Claude matches the request to the find-bug description. With disable-model-invocation: true, that description is not in context, so only you can start it, with /find-bug.",
        bn: "Claude অনুরোধটা find-bug-এর বিবরণের সঙ্গে মেলায়। disable-model-invocation: true থাকলে বিবরণ কনটেক্সটে থাকে না, তাই শুধু আপনি /find-bug দিয়ে চালাতে পারেন।",
      },
      changed: [
        { kind: "add", text: { en: "find-bug picked", bn: "find-bug বাছাই হলো" } },
        { kind: "change", text: { en: "Switch on: 2 descriptions", bn: "সুইচ চালু: ২টা বিবরণ" } },
      ],
    },
    {
      title: { en: "Full SKILL.md loads", bn: "পুরো SKILL.md লোড হয়" },
      body: {
        en: "Now the full body loads. It costs context only after use. Here it is 18 lines (example numbers). The other two bodies stay unloaded and cost nothing.",
        bn: "এবার পুরো বডি লোড হয়। ব্যবহারের পরেই এটা কনটেক্সট খরচ করে। এখানে এটা 18 লাইন (নমুনা সংখ্যা)। অন্য দুই বডি লোড হয় না, কোনো খরচও নেই।",
      },
      changed: [
        { kind: "add", text: { en: "Body: 18 lines (example)", bn: "বডি: 18 লাইন (নমুনা)" } },
        { kind: "change", text: { en: "Context grows with the body", bn: "বডির সঙ্গে কনটেক্সট বাড়ে" } },
      ],
    },
    {
      title: { en: "Tools are pre-approved", bn: "টুল আগে থেকে অনুমোদিত" },
      body: {
        en: "find-bug lists allowed-tools: Read Grep Glob. Claude can use them without a permission prompt during this turn. Other tools stay callable, and your permission settings still apply to them.",
        bn: "find-bug-এ allowed-tools: Read Grep Glob লেখা আছে। এই টার্নে Claude এগুলো অনুমতির প্রম্পট ছাড়া ব্যবহার করতে পারে। অন্য টুল বন্ধ হয় না, তাদের ওপর আপনার অনুমতির সেটিং খাটে।",
      },
      changed: [{ kind: "add", text: { en: "Read, Grep, Glob: no prompts", bn: "Read, Grep, Glob: প্রম্পট নেই" } }],
    },
    {
      title: { en: "Steps run, result returns", bn: "ধাপ চলে, ফলাফল ফেরে" },
      body: {
        en: "Claude follows the skill body: read the code, find broken assumptions, list bugs with evidence. Then it returns the bug report to you.",
        bn: "Claude স্কিলের বডি মেনে চলে: কোড পড়ে, ভুল ধরে নেওয়া জায়গা খোঁজে, প্রমাণসহ বাগ লেখে। তারপর বাগ রিপোর্ট আপনাকে ফেরত দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Bug report returned", bn: "বাগ রিপোর্ট ফেরত এলো" } }],
    },
    {
      title: { en: "Next message: grant ends", bn: "পরের বার্তায় অনুমতি শেষ" },
      body: {
        en: "The pre-approval clears when you send your next message. The skill's cost was one description line all the time, and the body only after use.",
        bn: "আপনার পরের বার্তা পাঠালে আগে-অনুমোদন মুছে যায়। স্কিলের খরচ ছিল সবসময় একটা বিবরণ লাইন, আর বডির খরচ শুধু ব্যবহারের পর।",
      },
      changed: [{ kind: "change", text: { en: "Tool grant cleared", bn: "টুলের অনুমতি মুছে গেল" } }],
    },
  ],
  learn: [
    { text: { en: "A description is always in context", bn: "বিবরণ সবসময় কনটেক্সটে থাকে" }, step: 0 },
    { text: { en: "disable-model-invocation hides the description", bn: "disable-model-invocation বিবরণ লুকায়" }, step: 2 },
    { text: { en: "The full body loads only on use", bn: "পুরো বডি লোড হয় শুধু ব্যবহারে" }, step: 3 },
    { text: { en: "allowed-tools skips prompts for one turn", bn: "allowed-tools এক টার্নের প্রম্পট বাদ দেয়" }, step: 4 },
  ],
  recap: {
    en: "A skill costs one description line all the time (none with disable-model-invocation: true) and its full body only after use. The line counts are example numbers.",
    bn: "স্কিলের খরচ সবসময় একটা বিবরণ লাইন (disable-model-invocation: true হলে তা-ও নয়), আর পুরো বডির খরচ শুধু ব্যবহারের পর। লাইনের সংখ্যাগুলো নমুনা।",
  },
};
