import type { VisualDef } from "./defs.ts";

/** The text of the multi-agent QA visual. */
export const DEF: VisualDef = {
  id: "multi-agent-qa",
  title: { en: "Four agents, passing files", bn: "চারটি এজেন্ট, ফাইলে ফাইলে কাজ" },
  promise: {
    en: "Pass a story through four agents by files, then make the story vague and watch the chain stop.",
    bn: "একটা স্টোরি চারটি এজেন্টের মধ্য দিয়ে ফাইলে পাঠান, তারপর স্টোরি অস্পষ্ট করুন আর দেখুন চেইন থেমে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Analyst writes analysis", bn: "অ্যানালিস্ট বিশ্লেষণ লেখে" },
      body: {
        en: "The requirement-analyst turns the story into rules, acceptance criteria and open questions. It writes analysis.md and ends with three lines: Status, Output, Open questions. Vague story: 2 example questions.",
        bn: "requirement-analyst স্টোরিকে নিয়ম, acceptance criteria আর খোলা প্রশ্নে বদলায়। সে analysis.md লেখে এবং তিন লাইনে শেষ করে: Status, Output, Open questions। অস্পষ্ট স্টোরি: উদাহরণ 2টি প্রশ্ন।",
      },
      changed: [
        { kind: "add", text: { en: "analysis.md, Status: done", bn: "analysis.md, স্ট্যাটাস: done" } },
        { kind: "change", text: { en: "Vague story: blocked, chain stops", bn: "অস্পষ্ট স্টোরি: blocked, চেইন থামে" } },
      ],
    },
    {
      title: { en: "Designer writes cases", bn: "ডিজাইনার কেস লেখে" },
      body: {
        en: "The test-designer reads analysis.md and the code. It writes test-cases.md. It never saw the story's chat, only the file. The hand-off is a file, not a summary.",
        bn: "test-designer analysis.md আর কোড পড়ে এবং test-cases.md লেখে। সে চ্যাট দেখেনি, শুধু ফাইল দেখেছে। হ্যান্ড-অফ একটা ফাইল, সারাংশ নয়।",
      },
      changed: [{ kind: "add", text: { en: "test-cases.md", bn: "ফাইল test-cases.md" } }],
    },
    {
      title: { en: "Executor records results", bn: "এক্সিকিউটর ফল লেখে" },
      body: {
        en: "The test-executor runs the cases on a test environment and writes test-result.md. Its tools include Bash, so it is the agent to put in a sandbox.",
        bn: "test-executor টেস্ট এনভায়রনমেন্টে কেসগুলো চালায় এবং test-result.md লেখে। তার tool-এ Bash আছে, তাই একে sandbox-এ রাখা দরকার।",
      },
      changed: [{ kind: "add", text: { en: "test-result.md", bn: "ফাইল test-result.md" } }],
    },
    {
      title: { en: "Reviewer tries to disprove", bn: "রিভিউয়ার ভুল প্রমাণ করতে চায়" },
      body: {
        en: "The qa-reviewer gets all three files and the requirement, not the writers' reasoning. It tries to disprove each case. It has only Read, Grep, Glob, so it writes nothing.",
        bn: "qa-reviewer তিনটি ফাইল আর requirement পায়, লেখকদের যুক্তি পায় না। সে প্রতিটি কেস ভুল প্রমাণ করতে চায়। তার শুধু Read, Grep, Glob আছে, তাই সে কিছু লেখে না।",
      },
      changed: [{ kind: "add", text: { en: "Reviewer reads files only", bn: "রিভিউয়ার শুধু ফাইল পড়ে" } }],
    },
    {
      title: { en: "Gate returns a line", bn: "গেট একটা লাইন দেয়" },
      body: {
        en: "The reviewer ends with one line: Gate: PASS or Gate: BLOCKED. Here nothing was open, so it is PASS. With the vague story the chain stopped at step 1, so no gate line exists.",
        bn: "রিভিউয়ার এক লাইনে শেষ করে: Gate: PASS বা Gate: BLOCKED। এখানে কিছু খোলা নেই, তাই PASS। অস্পষ্ট স্টোরিতে চেইন প্রথম ধাপেই থেমেছে, তাই গেট লাইন নেই।",
      },
      changed: [
        { kind: "add", text: { en: "Gate: PASS", bn: "গেট: PASS" } },
        { kind: "change", text: { en: "Vague story: no gate at all", bn: "অস্পষ্ট স্টোরি: কোনো গেট নেই" } },
      ],
    },
    {
      title: { en: "You approve the post", bn: "আপনি পোস্ট অনুমোদন করেন" },
      body: {
        en: "Posting to Jira, GitHub or a chat is a shared system, so a person must decide. The agents do not post. The main session drafts it, you read it, then it posts. Vague story: it asks you its open questions.",
        bn: "Jira, GitHub বা চ্যাটে পোস্ট করা shared system-এর কাজ, তাই মানুষকে সিদ্ধান্ত নিতে হয়। এজেন্ট পোস্ট করে না। main session খসড়া করে, আপনি পড়েন, তারপর পোস্ট হয়। অস্পষ্ট স্টোরিতে সে আপনাকে খোলা প্রশ্ন করে।",
      },
      changed: [
        { kind: "add", text: { en: "Human approval before posting", bn: "পোস্টের আগে মানুষের অনুমোদন" } },
        { kind: "change", text: { en: "Blocked: main session asks you", bn: "Blocked: main session আপনাকে জিজ্ঞেস করে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What each of the four agents reads and writes", bn: "চারটি এজেন্টের প্রত্যেকে কী পড়ে ও লেখে" }, step: 2 },
    { text: { en: "Why hand-offs are files, not chat", bn: "হ্যান্ড-অফ কেন চ্যাট নয়, ফাইল" }, step: 1 },
    { text: { en: "Why the reviewer only sees files", bn: "রিভিউয়ার কেন শুধু ফাইল দেখে" }, step: 3 },
    { text: { en: "How one blocked status or open question stops the chain", bn: "একটা blocked status বা খোলা প্রশ্ন কীভাবে চেইন থামায়" }, step: 0 },
    { text: { en: "Where a person must approve", bn: "কোথায় মানুষকে অনুমোদন দিতে হয়" }, step: 5 },
  ],
  recap: {
    en: "Agents pass files, and each ends with Status, Output and Open questions. A blocked status or an open question stops every later agent, and a person decides before anything is posted. The count of 2 questions is an example number.",
    bn: "এজেন্টরা ফাইল পাঠায় এবং প্রত্যেকে Status, Output আর Open questions দিয়ে শেষ করে। blocked status বা খোলা প্রশ্ন পরের সব এজেন্টকে থামায়, আর পোস্টের আগে মানুষ সিদ্ধান্ত নেয়। 2টি প্রশ্ন একটি উদাহরণ সংখ্যা।",
  },
};
