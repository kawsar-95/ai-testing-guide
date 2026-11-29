import type { VisualDef } from "./defs.ts";

/** The text of the "How Claude Code works" visual. The test counts are example numbers. */
export const DEF: VisualDef = {
  id: "how-claude-code-works",
  title: { en: "The agentic loop on a failing test", bn: "একটা ফেইলিং টেস্টে এজেন্টিক লুপ" },
  promise: {
    en: "Follow gather, act, verify as Claude fixes failing tests, then switch the first fix and press Esc.",
    bn: "Claude ফেইলিং টেস্ট ঠিক করার সময় সংগ্রহ, কাজ, যাচাই অনুসরণ করুন, তারপর প্রথম ফিক্স বদলান আর Esc চাপুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "You ask", bn: "আপনি বলেন" },
      body: {
        en: "You ask Claude to “fix the failing tests”. Claude works in three phases: gather context, take action, verify results. Here 3 tests fail (example numbers).",
        bn: "আপনি Claude-কে বলেন “fix the failing tests”। Claude তিন ধাপে কাজ করে: context সংগ্রহ, কাজ করা, ফল যাচাই। এখানে 3টা টেস্ট ব্যর্থ (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "Three phases: gather, act, verify", bn: "তিন ধাপ: সংগ্রহ, কাজ, যাচাই" } },
        { kind: "add", text: { en: "3 failing tests (example)", bn: "3টা ব্যর্থ টেস্ট (উদাহরণ)" } },
      ],
    },
    {
      title: { en: "Run the suite", bn: "স্যুট চালান" },
      body: {
        en: "Gather context: Claude runs the test suite with a tool to see what fails. Each tool result feeds the next decision.",
        bn: "Context সংগ্রহ: কোনগুলো ব্যর্থ তা দেখতে Claude একটা টুল দিয়ে test suite চালায়। প্রতিটা টুলের ফল পরের সিদ্ধান্তে কাজে লাগে।",
      },
      changed: [
        { kind: "add", text: { en: "Phase: gather", bn: "ধাপ: সংগ্রহ" } },
        { kind: "add", text: { en: "Tool call: Bash runs the tests", bn: "টুল কল: Bash টেস্ট চালায়" } },
      ],
    },
    {
      title: { en: "Read errors and code", bn: "এরর আর কোড পড়ুন" },
      body: {
        en: "Still gathering: Claude reads the error output, searches for the related source files, and reads them. Read asks no permission.",
        bn: "এখনও সংগ্রহ চলছে: Claude এরর আউটপুট পড়ে, সংশ্লিষ্ট source file খোঁজে এবং সেগুলো পড়ে। Read-এর জন্য অনুমতি লাগে না।",
      },
      changed: [{ kind: "change", text: { en: "Tool call: Read and search", bn: "টুল কল: Read ও সার্চ" } }],
    },
    {
      title: { en: "Edit the code", bn: "কোড বদলান" },
      body: {
        en: "Act: Claude edits the code. Before it edits a file, Claude Code saves a snapshot. The Edit tool asks your permission first.",
        bn: "কাজ করা: Claude কোড edit করে। file edit করার আগে Claude Code একটা snapshot save করে। Edit টুল আগে আপনার অনুমতি চায়।",
      },
      changed: [
        { kind: "change", text: { en: "Phase: act", bn: "ধাপ: কাজ" } },
        { kind: "add", text: { en: "Snapshot saved before the edit", bn: "edit-এর আগে snapshot save" } },
      ],
    },
    {
      title: { en: "Verify with tests", bn: "টেস্ট দিয়ে যাচাই" },
      body: {
        en: "Verify: Claude runs the tests again. Use the switch. If the first fix works, 0 tests fail. If it fails, 1 test is still red (example numbers).",
        bn: "যাচাই: Claude আবার টেস্ট চালায়। সুইচ ব্যবহার করুন। প্রথম ফিক্স কাজ করলে 0টা টেস্ট ব্যর্থ। না করলে 1টা এখনও লাল (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "change", text: { en: "Phase: verify", bn: "ধাপ: যাচাই" } },
        { kind: "change", text: { en: "Failing tests: new count", bn: "ব্যর্থ টেস্ট: নতুন সংখ্যা" } },
      ],
    },
    {
      title: { en: "Green, or loop again", bn: "সবুজ, নয়তো আবার লুপ" },
      body: {
        en: "Green: the loop ends. Red: verify feeds back into gather and Claude takes turn 2. You do not start over. A bug fix can cycle through all three phases many times.",
        bn: "সবুজ হলে লুপ শেষ। লাল হলে যাচাই আবার সংগ্রহে ফেরে আর Claude দ্বিতীয় দফা নেয়। নতুন করে শুরু করতে হয় না। একটা bug fix তিন ধাপে অনেকবার ঘোরে।",
      },
      changed: [
        { kind: "change", text: { en: "Red: loop back, turn 2", bn: "লাল: লুপে ফেরা, দফা 2" } },
        { kind: "change", text: { en: "Green: the loop ends", bn: "সবুজ: লুপ শেষ" } },
      ],
    },
    {
      title: { en: "Press Esc", bn: "Esc চাপুন" },
      body: {
        en: "You are part of the loop. Press Esc to stop Claude at once. Claude Code also cancels the running tool call. To correct without a stop, type and press Enter.",
        bn: "আপনিও এই লুপের অংশ। Claude-কে সাথে সাথে থামাতে Esc চাপুন। Claude Code চলমান টুল কলও বাতিল করে। না থামিয়ে সংশোধন করতে লিখে Enter চাপুন।",
      },
      changed: [
        { kind: "add", text: { en: "You press Esc", bn: "আপনি Esc চাপেন" } },
        { kind: "change", text: { en: "Tool call cancelled", bn: "টুল কল বাতিল" } },
      ],
    },
  ],
  learn: [
    { text: { en: "The three phases: gather, act, verify", bn: "তিন ধাপ: সংগ্রহ, কাজ, যাচাই" }, step: 0 },
    { text: { en: "Each tool result feeds the next decision", bn: "প্রতিটা টুলের ফল পরের সিদ্ধান্তে কাজে লাগে" }, step: 2 },
    { text: { en: "Why verify can loop back to gather", bn: "যাচাই কেন সংগ্রহে ফিরতে পারে" }, step: 5 },
    { text: { en: "How Esc cuts into the loop", bn: "Esc কীভাবে লুপ থামায়" }, step: 6 },
  ],
  recap: {
    en: "Claude loops gather, act, verify until the check is green, and you can stop it with Esc at any time. The test counts are example numbers.",
    bn: "Claude সংগ্রহ, কাজ, যাচাই লুপে ঘোরে যতক্ষণ না চেক সবুজ হয়, আর আপনি যেকোনো সময় Esc দিয়ে থামাতে পারেন। টেস্টের সংখ্যাগুলো উদাহরণ।",
  },
};
