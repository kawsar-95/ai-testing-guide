import type { VisualDef } from "./defs.ts";

/** The text of the TypeScript strict-checks visual. */
export const DEF: VisualDef = {
  id: "typescript-strict-checks",
  title: { en: "strict catches the missing value", bn: "strict মিসিং ভ্যালু ধরে ফেলে" },
  promise: {
    en: "Turn strictNullChecks on and see a hidden bug turn into a compile error.",
    bn: "strictNullChecks চালু করুন আর দেখুন লুকানো bug একটা কম্পাইল এরর হয়ে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Name the shapes", bn: "আকারের নাম দিন" },
      body: {
        en: "A type alias is a name for any type. An interface names the shape of an object. Here User has a name and a role.",
        bn: "type alias যেকোনো type-এর নাম। interface একটা object-এর আকারের নাম। এখানে User-এর একটা name আর একটা role আছে।",
      },
      changed: [{ kind: "add", text: { en: "Type alias and interface", bn: "type alias আর interface" } }],
    },
    {
      title: { en: "Close the list", bn: "তালিকা বন্ধ করুন" },
      body: {
        en: "A union says one of these. With exact values, Role is only 'tester' or 'developer'. The checker rejects anything else.",
        bn: "union মানে এগুলোর একটা। নির্দিষ্ট value দিয়ে Role হয় শুধু 'tester' বা 'developer'। চেকার বাকি সব বাতিল করে।",
      },
      changed: [{ kind: "add", text: { en: "Role: a closed union", bn: "Role: বন্ধ union" } }],
    },
    {
      title: { en: "Mark the missing", bn: "যা নেই তা চিহ্নিত করুন" },
      body: {
        en: "A ? after a field name makes it optional. So email may be missing, and user.email may be undefined. Remember this.",
        bn: "field-এর নামের পরে ? দিলে সেটা optional হয়। তাই email না-ও থাকতে পারে, আর user.email হতে পারে undefined। মনে রাখুন।",
      },
      changed: [{ kind: "add", text: { en: "email? may be missing", bn: "email? না-ও থাকতে পারে" } }],
    },
    {
      title: { en: "Check, then run", bn: "চেক করুন, তারপর চালান" },
      body: {
        en: "tsc --strict checks users.ts: no errors. node users.ts runs it. These are two separate tools. Use the switch to turn strict on or off.",
        bn: "tsc --strict users.ts চেক করে: কোনো এরর নেই। node users.ts সেটা চালায়। এ দুটো আলাদা টুল। সুইচ দিয়ে strict চালু বা বন্ধ করুন।",
      },
      changed: [{ kind: "add", text: { en: "tsc: 0 errors; node runs", bn: "tsc: ০ এরর; node চলে" } }, { kind: "add", text: { en: "Strict switch", bn: "strict সুইচ" } }],
    },
    {
      title: { en: "A bad role", bn: "ভুল role" },
      body: {
        en: "Change Asha's role to 'manager'. tsc reports it, with strict on or off. But node still runs and prints Asha (manager): Node.js does no type check.",
        bn: "Asha-র role বদলে 'manager' করুন। strict চালু বা বন্ধ, tsc এরর দেখায়। কিন্তু node তবুও চলে আর Asha (manager) ছাপে: Node.js type check করে না।",
      },
      changed: [{ kind: "change", text: { en: "tsc: 1 error", bn: "tsc: ১টা এরর" } }, { kind: "add", text: { en: "node still runs", bn: "node তবুও চলে" } }],
    },
    {
      title: { en: "Delete the null check", bn: "null check মুছুন" },
      body: {
        en: "Put the role back and delete the if line. Strict on: tsc says user.email is possibly 'undefined'. Strict off: tsc is silent. Either way node crashes (example numbers).",
        bn: "role আগের মতো করে if লাইনটা মুছুন। strict চালু: tsc বলে user.email হয়তো 'undefined'। strict বন্ধ: tsc চুপ। দুই ক্ষেত্রেই node ক্র্যাশ করে (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "change", text: { en: "Strict on: error before run", bn: "strict চালু: চলার আগে এরর" } }, { kind: "change", text: { en: "Strict off: crash only", bn: "strict বন্ধ: শুধু ক্র্যাশ" } }],
    },
    {
      title: { en: "Narrow it", bn: "সরু করে আনুন" },
      body: {
        en: "Put the check back. A check such as typeof or === undefined narrows the type inside the branch. tsc is quiet and node no longer crashes.",
        bn: "check আবার বসান। typeof বা === undefined-এর মতো চেক branch-এর ভেতরে type সরু করে আনে। tsc চুপ, আর node আর ক্র্যাশ করে না।",
      },
      changed: [{ kind: "change", text: { en: "tsc: 0 errors, no crash", bn: "tsc: ০ এরর, ক্র্যাশ নেই" } }],
    },
    {
      title: { en: "any switches it off", bn: "any চেক বন্ধ করে" },
      body: {
        en: "A value of type any is not type-checked. With user: any, tsc stays silent even with strict on. The crash can come back (example).",
        bn: "any type-এর value type-check হয় না। user: any হলে strict চালু থাকলেও tsc চুপ থাকে। ক্র্যাশ ফিরে আসতে পারে (নমুনা)।",
      },
      changed: [{ kind: "change", text: { en: "any: checking is off", bn: "any: চেক বন্ধ" } }],
    },
  ],
  learn: [
    { text: { en: "How a ? field may be missing", bn: "? field কীভাবে না থাকতে পারে" }, step: 2 },
    { text: { en: "Node runs code without type checks", bn: "Node type check ছাড়াই কোড চালায়" }, step: 4 },
    { text: { en: "What strict adds for null", bn: "null-এর জন্য strict কী যোগ করে" }, step: 5 },
    { text: { en: "How narrowing fixes the error", bn: "narrowing কীভাবে এরর সারায়" }, step: 6 },
    { text: { en: "Why any hides bugs", bn: "any কেন bug লুকায়" }, step: 7 },
  ],
  recap: {
    en: "tsc checks types and node does not. With strict on, the missing null check is an error before the run, not a crash at run time. readonly is also checked only by tsc.",
    bn: "tsc type চেক করে, node করে না। strict চালু থাকলে null check-এর অভাব চলার আগেই এরর হয়, চলার সময় ক্র্যাশ নয়। readonly-ও শুধু tsc চেক করে।",
  },
};
