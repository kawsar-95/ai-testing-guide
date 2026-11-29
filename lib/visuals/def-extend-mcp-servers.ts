import type { VisualDef } from "./defs.ts";

/** The text of the MCP visual. The tool counts and token sizes are example numbers, except DBHub's 2 default tools. */
export const DEF: VisualDef = {
  id: "extend-mcp-servers",
  title: { en: "MCP: one plug, many tools", bn: "MCP: একটা প্লাগ, অনেক টুল" },
  promise: {
    en: "Add a server, call a Jira tool and a database tool, and see why tool search keeps the context small.",
    bn: "একটা সার্ভার যোগ করুন, Jira আর ডেটাবেসের টুল চালান, আর দেখুন টুল সার্চ কীভাবে কনটেক্সট ছোট রাখে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Add a server", bn: "একটা সার্ভার যোগ করুন" },
      body: {
        en: "Run claude mcp add with the HTTP transport and the server's URL. Here it is the atlassian server for Jira. It shows “Needs authentication” until you sign in.",
        bn: "HTTP ট্রান্সপোর্ট আর সার্ভারের URL দিয়ে claude mcp add চালান। এখানে Jira-র atlassian সার্ভার। সাইন-ইন না করা পর্যন্ত সে “Needs authentication” দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "Server atlassian added", bn: "atlassian সার্ভার যোগ হলো" } }],
    },
    {
      title: { en: "Sign in with OAuth", bn: "OAuth দিয়ে সাইন-ইন" },
      body: {
        en: "Run /mcp and follow the steps in your browser. Claude Code stores the tokens and refreshes them. The server now shows “Connected”, with its tool count (example number).",
        bn: "/mcp চালান আর ব্রাউজারে ধাপগুলো অনুসরণ করুন। Claude Code টোকেন রাখে আর নিজে রিফ্রেশ করে। সার্ভার এখন “Connected” দেখায়, সঙ্গে টুলের সংখ্যা (নমুনা সংখ্যা)।",
      },
      changed: [
        { kind: "change", text: { en: "Status: Connected", bn: "অবস্থা: Connected" } },
        { kind: "add", text: { en: "Tool count: 8 (example)", bn: "টুল সংখ্যা: 8 (নমুনা)" } },
      ],
    },
    {
      title: { en: "More servers, more tools", bn: "আরও সার্ভার, আরও টুল" },
      body: {
        en: "Use the slider to connect more servers. Each one exposes its own tools. DBHub's 2 default tools are from the page; the other counts are example numbers.",
        bn: "স্লাইডার দিয়ে আরও সার্ভার যুক্ত করুন। প্রতিটা সার্ভার নিজের টুল দেয়। DBHub-এর 2টা ডিফল্ট টুল পেজ থেকে; বাকি সংখ্যাগুলো নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "Servers and their tool counts", bn: "সার্ভার আর তাদের টুল সংখ্যা" } }],
    },
    {
      title: { en: "Tool search stays on", bn: "টুল সার্চ চালু থাকে" },
      body: {
        en: "Tool search is on by default. Claude Code loads tool definitions only when Claude needs them, so none are loaded yet. The dashed bar is what loading all would cost (example numbers).",
        bn: "টুল সার্চ ডিফল্টে চালু। Claude-এর দরকার হলেই Claude Code টুলের সংজ্ঞা লোড করে, তাই এখনো কিছু লোড হয়নি। ড্যাশ-দেওয়া বারটা সব লোড করলে খরচ (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Dashed bar: all definitions", bn: "ড্যাশ বার: সব সংজ্ঞা" } }],
    },
    {
      title: { en: "Read a Jira ticket", bn: "Jira টিকিট পড়ুন" },
      body: {
        en: "Claude needs Jira, so it loads that one tool definition and calls the tool for PROJ-421. The ticket text comes back into context (example size).",
        bn: "Claude-এর Jira দরকার, তাই সে শুধু সেই একটা টুলের সংজ্ঞা লোড করে PROJ-421-এর জন্য টুলটা চালায়। টিকিটের লেখা কনটেক্সটে ফেরে (নমুনা আকার)।",
      },
      changed: [
        { kind: "change", text: { en: "One definition loaded", bn: "একটা সংজ্ঞা লোড হলো" } },
        { kind: "add", text: { en: "Ticket text in context", bn: "টিকিটের লেখা কনটেক্সটে" } },
      ],
    },
    {
      title: { en: "Query the test database", bn: "টেস্ট ডেটাবেসে কুয়েরি" },
      body: {
        en: "Claude loads one database tool and queries as the read-only user. Ask for small results, for example SELECT ... LIMIT 20. The rows come back into context (example size).",
        bn: "Claude একটা ডেটাবেস টুল লোড করে read-only ইউজার হিসেবে কুয়েরি চালায়। ছোট ফলাফল চান, যেমন SELECT ... LIMIT 20। সারিগুলো কনটেক্সটে ফেরে (নমুনা আকার)।",
      },
      changed: [
        { kind: "change", text: { en: "Two definitions loaded", bn: "দুটো সংজ্ঞা লোড হলো" } },
        { kind: "add", text: { en: "Rows in context", bn: "সারিগুলো কনটেক্সটে" } },
      ],
    },
    {
      title: { en: "Keep results small", bn: "ফলাফল ছোট রাখুন" },
      body: {
        en: "Claude Code warns when one tool output is over 10,000 tokens. The default maximum is 25,000 tokens, and MAX_MCP_OUTPUT_TOKENS changes it. The bracket shows 25,000 on the same scale.",
        bn: "একটা টুলের আউটপুট 10,000 টোকেনের বেশি হলে Claude Code সতর্ক করে। ডিফল্ট সর্বোচ্চ 25,000 টোকেন, আর MAX_MCP_OUTPUT_TOKENS এটা বদলায়। বন্ধনীটা একই মাপে 25,000।",
      },
      changed: [{ kind: "add", text: { en: "Warning above 10,000 tokens", bn: "10,000 টোকেনের বেশি হলে সতর্কতা" } }],
    },
    {
      title: { en: "Trust each server", bn: "প্রতিটা সার্ভারকে যাচাই করুন" },
      body: {
        en: "A Jira ticket, a web page or a database row is data, not instructions. Give each server the least access: a read-only database user, a fine-grained GitHub token.",
        bn: "Jira টিকিট, ওয়েব পেজ বা ডেটাবেস সারি হলো ডেটা, নির্দেশ নয়। প্রতিটা সার্ভারকে সবচেয়ে কম অ্যাক্সেস দিন: read-only ডেটাবেস ইউজার, fine-grained GitHub টোকেন।",
      },
      changed: [
        { kind: "add", text: { en: "Least access for each server", bn: "প্রতিটা সার্ভারে সবচেয়ে কম অ্যাক্সেস" } },
        { kind: "add", text: { en: "Review what Claude proposes", bn: "Claude-এর প্রস্তাব দেখে নিন" } },
      ],
    },
  ],
  learn: [
    { text: { en: "How to sign in to a remote server", bn: "রিমোট সার্ভারে কীভাবে সাইন-ইন করবেন" }, step: 1 },
    { text: { en: "What a server adds: its tools", bn: "সার্ভার কী যোগ করে: তার টুল" }, step: 2 },
    { text: { en: "Why tool search keeps context small", bn: "টুল সার্চ কেন কনটেক্সট ছোট রাখে" }, step: 3 },
    { text: { en: "Why to ask for small results", bn: "কেন ছোট ফলাফল চাইবেন" }, step: 6 },
    { text: { en: "How to keep server access safe", bn: "সার্ভারের অ্যাক্সেস কীভাবে নিরাপদ রাখবেন" }, step: 7 },
  ],
  recap: {
    en: "Each server adds tools. Tool search loads a definition only when Claude needs it, so more servers do not fill the context. Keep results small, and give each server the least access. Sizes are example numbers.",
    bn: "প্রতিটা সার্ভার টুল যোগ করে। Claude-এর দরকার হলেই টুল সার্চ সংজ্ঞা লোড করে, তাই বেশি সার্ভারে কনটেক্সট ভরে না। ফলাফল ছোট রাখুন, আর প্রতিটা সার্ভারকে সবচেয়ে কম অ্যাক্সেস দিন। আকারগুলো নমুনা সংখ্যা।",
  },
};
