import type { VisualDef } from "./defs.ts";

/** The text of the PreToolUse hook visual. The edit counts (4 attempts, 2 protected) are example numbers. */
export const DEF: VisualDef = {
  id: "extend-hooks-pretooluse",
  title: { en: "A hook blocks what CLAUDE.md cannot", bn: "হুক যা ব্লক করে, CLAUDE.md তা পারে না" },
  promise: {
    en: "Try to edit .env and see a hook deny it before the tool runs. Then change where the rule lives.",
    bn: ".env এডিট করার চেষ্টা করুন আর দেখুন টুল চলার আগেই হুক সেটা আটকায়। তারপর নিয়মটা কোথায় থাকে তা বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Claude plans an edit", bn: "Claude এডিটের পরিকল্পনা করে" },
      body: {
        en: "Claude wants to edit .env. CLAUDE.md says “never edit .env”, but that is only text that Claude reads. It does not block anything.",
        bn: "Claude .env এডিট করতে চায়। CLAUDE.md-এ লেখা আছে “never edit .env”, কিন্তু সেটা শুধু লেখা, যা Claude পড়ে। সেটা কিছু ব্লক করে না।",
      },
      changed: [{ kind: "add", text: { en: "Planned call: Edit .env", bn: "পরিকল্পিত কল: Edit .env" } }],
    },
    {
      title: { en: "PreToolUse fires", bn: "PreToolUse চালু হয়" },
      body: {
        en: "Before the tool runs, Claude Code fires the PreToolUse event. A hook on this event can block the call.",
        bn: "টুল চলার আগে Claude Code PreToolUse ইভেন্ট চালু করে। এই ইভেন্টের একটা হুক কলটা ব্লক করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "PreToolUse hook is called", bn: "PreToolUse হুক ডাকা হয়" } }],
    },
    {
      title: { en: "Matcher checks the tool", bn: "ম্যাচার টুল মেলায়" },
      body: {
        en: "The matcher Edit|Write tests the tool name. It is case-sensitive. Edit matches, so the hook runs. A Bash call would not match.",
        bn: "ম্যাচার Edit|Write টুলের নাম মেলায়। বড়-ছোট হাতের অক্ষর আলাদা ধরা হয়। Edit মেলে, তাই হুক চলে। Bash কল মিলত না।",
      },
      changed: [{ kind: "add", text: { en: "Matcher Edit|Write: match", bn: "ম্যাচার Edit|Write: মিলেছে" } }],
    },
    {
      title: { en: "Hook reads JSON", bn: "হুক JSON পড়ে" },
      body: {
        en: "A command hook gets the event as JSON on stdin. The script reads tool_input.file_path and sees .env.",
        bn: "একটা command হুক ইভেন্টটা stdin-এ JSON হিসেবে পায়। স্ক্রিপ্ট tool_input.file_path পড়ে আর .env দেখে।",
      },
      changed: [{ kind: "add", text: { en: "stdin: file_path .env", bn: "stdin-এ file_path .env" } }],
    },
    {
      title: { en: "The exit code decides", bn: "এক্সিট কোড ঠিক করে" },
      body: {
        en: "Exit 2 is a blocking error. Exit 1 is not: the action continues. Use the buttons to compare. Example numbers: 4 edit attempts, 2 on protected paths.",
        bn: "Exit 2 হলো ব্লকিং এরর। Exit 1 তা নয়: কাজ চলতে থাকে। বোতাম দিয়ে তুলনা করুন। উদাহরণ সংখ্যা: ৪টা এডিটের চেষ্টা, ২টা সুরক্ষিত পথে।",
      },
      changed: [{ kind: "add", text: { en: "Exit code on the stage", bn: "স্টেজে এক্সিট কোড" } }, { kind: "change", text: { en: "Exit 2 blocks, exit 1 does not", bn: "exit 2 ব্লক করে, exit 1 করে না" } }],
    },
    {
      title: { en: "Blocked, or not", bn: "ব্লক হলো, বা হলো না" },
      body: {
        en: "With exit 2 the Edit tool never runs, and Claude gets the stderr text as the reason. With CLAUDE.md only, or with exit 1, the edit goes through.",
        bn: "Exit 2 হলে Edit টুল কখনো চলে না, আর Claude stderr-এর লেখাটা কারণ হিসেবে পায়। শুধু CLAUDE.md থাকলে, বা exit 1 হলে, এডিট হয়ে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Exit 2: .env untouched", bn: "exit 2: .env অপরিবর্তিত" } }, { kind: "change", text: { en: "Otherwise: .env changed", bn: "অন্যথায়: .env বদলে যায়" } }],
    },
    {
      title: { en: "Bash is not covered", bn: "Bash এর আওতায় নয়" },
      body: {
        en: "This hook sees only Edit and Write. A Bash command can also change a file. Add deny rules such as Edit(./.env) to permissions.deny.",
        bn: "এই হুক শুধু Edit আর Write দেখে। একটা Bash কমান্ডও ফাইল বদলাতে পারে। permissions.deny-তে Edit(./.env)-এর মতো deny রুল যোগ করুন।",
      },
      changed: [{ kind: "add", text: { en: "Bash path, not seen by the hook", bn: "Bash পথ, হুক দেখে না" } }],
    },
  ],
  learn: [
    { text: { en: "A rule in CLAUDE.md is text, not a block", bn: "CLAUDE.md-এর নিয়ম শুধু লেখা, ব্লক নয়" }, step: 0 },
    { text: { en: "What the matcher Edit|Write selects", bn: "ম্যাচার Edit|Write কী বেছে নেয়" }, step: 2 },
    { text: { en: "Exit 2 blocks the tool, exit 1 does not", bn: "Exit 2 টুল ব্লক করে, exit 1 করে না" }, step: 4 },
    { text: { en: "Why to add deny rules for Bash", bn: "Bash-এর জন্য কেন deny রুল লাগে" }, step: 6 },
  ],
  recap: {
    en: "A PreToolUse hook on Edit|Write that exits 2 blocks the tool, so .env stays untouched. CLAUDE.md alone, or exit 1, blocks nothing. Bash needs deny rules. The counts are examples.",
    bn: "Edit|Write-এর PreToolUse হুক exit 2 দিলে টুল ব্লক হয়, তাই .env অপরিবর্তিত থাকে। শুধু CLAUDE.md বা exit 1 কিছু ব্লক করে না। Bash-এর জন্য deny রুল লাগে। সংখ্যাগুলো উদাহরণ।",
  },
};
