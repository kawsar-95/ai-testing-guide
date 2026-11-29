import type { VisualDef } from "./defs.ts";

/** The text of the MCP connectors visual. Tool counts (6, 4, 3) and the 12 rows are example numbers. */
export const DEF: VisualDef = {
  id: "mcp-connectors",
  title: { en: "One host, many MCP servers", bn: "একটা host, অনেক MCP server" },
  promise: {
    en: "Plug three servers into one host and see each client, transport, and tool list appear.",
    bn: "একটা host-এ তিনটা server লাগান আর প্রতিটা client, transport আর টুলের তালিকা আসতে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Host starts alone", bn: "host একা শুরু করে" },
      body: {
        en: "Claude Code is the host: the AI app. It has no clients yet, because it has no servers. A tester asks it a question.",
        bn: "Claude Code হলো host, মানে AI অ্যাপ। এখনো কোনো server নেই, তাই কোনো client-ও নেই। একজন টেস্টার তাকে একটা প্রশ্ন করে।",
      },
      changed: [{ kind: "add", text: { en: "Host: Claude Code", bn: "হোস্ট: Claude Code" } }],
    },
    {
      title: { en: "Add the browser server", bn: "ব্রাউজার server যোগ করুন" },
      body: {
        en: "The host makes one client for the Playwright server. The server runs on your machine, so the client uses stdio, which connects two processes on the same machine.",
        bn: "host Playwright server-এর জন্য একটা client বানায়। server আপনার মেশিনে চলে, তাই client stdio ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "Client 1 over stdio", bn: "client 1, stdio-তে" } }, { kind: "add", text: { en: "One arrow to Playwright", bn: "Playwright-এ একটা তীর" } }],
    },
    {
      title: { en: "Add the tracker server", bn: "tracker server যোগ করুন" },
      body: {
        en: "The issue tracker server is remote. So the host makes client 2, and it uses Streamable HTTP. Each client keeps its own connection to its server.",
        bn: "issue tracker server রিমোট। তাই host client 2 বানায়, আর সে Streamable HTTP ব্যবহার করে। প্রতিটা client নিজের server-এর সাথে আলাদা কানেকশন রাখে।",
      },
      changed: [{ kind: "add", text: { en: "Client 2 over Streamable HTTP", bn: "client 2, Streamable HTTP-তে" } }],
    },
    {
      title: { en: "Add the test database", bn: "টেস্ট ডেটাবেস যোগ করুন" },
      body: {
        en: "The test database server is local, so client 3 uses stdio. The database user is read-only. Three servers now mean exactly three clients and three arrows.",
        bn: "টেস্ট ডেটাবেস server লোকাল, তাই client 3 stdio ব্যবহার করে। ডেটাবেস ইউজার শুধু পড়তে পারে। তিনটা server মানে ঠিক তিনটা client আর তিনটা তীর।",
      },
      changed: [{ kind: "add", text: { en: "Client 3 over stdio", bn: "client 3, stdio-তে" } }, { kind: "add", text: { en: "DB user: read-only", bn: "DB ইউজার: শুধু পড়া" } }],
    },
    {
      title: { en: "Ask for the tools", bn: "টুলের তালিকা চান" },
      body: {
        en: "Each client first asks its server for the list: tools/list. A tool has a name, a description, and an inputSchema. The tool counts here are example numbers.",
        bn: "প্রতিটা client প্রথমে নিজের server-এর কাছে তালিকা চায়: tools/list। একটা টুলের নাম, বর্ণনা আর inputSchema থাকে। এখানকার টুলের সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "tools/list: 6 + 4 + 3 tools", bn: "tools/list: 6 + 4 + 3 টুল" } }],
    },
    {
      title: { en: "Call one tool", bn: "একটা টুল কল করুন" },
      body: {
        en: "The tester asks which test users have an expired card. The client calls a query tool with tools/call, and the read-only database user is enough. The rows come back.",
        bn: "টেস্টার জিজ্ঞেস করে কোন টেস্ট ইউজারের কার্ড মেয়াদোত্তীর্ণ। client tools/call দিয়ে একটা query টুল কল করে, আর শুধু-পড়া ইউজারই যথেষ্ট। সারিগুলো ফিরে আসে।",
      },
      changed: [{ kind: "add", text: { en: "tools/call: a query tool", bn: "tools/call: একটা query টুল" } }],
    },
    {
      title: { en: "Try a delete", bn: "মোছার চেষ্টা করুন" },
      body: {
        en: "Now the tester asks to clean up data. With the read-only user, the delete is refused. Switch to full rights and the same call goes through. Example: 12 rows. Give the smallest access.",
        bn: "এবার টেস্টার ডেটা মুছতে বলে। শুধু-পড়া ইউজারে মোছা ঠেকে যায়। পূর্ণ অধিকারে একই কল পার হয়ে যায়। উদাহরণ: 12টা সারি। সবচেয়ে কম অ্যাক্সেস দিন।",
      },
      changed: [{ kind: "change", text: { en: "Access decides what a call does", bn: "অ্যাক্সেসই ঠিক করে কল কী করবে" } }],
    },
  ],
  learn: [
    { text: { en: "The host makes one client for each server", bn: "host প্রতিটা server-এর জন্য একটা করে client বানায়" }, step: 3 },
    { text: { en: "Local servers use stdio, remote ones Streamable HTTP", bn: "লোকাল server stdio, রিমোট server Streamable HTTP ব্যবহার করে" }, step: 2 },
    { text: { en: "A client asks tools/list, then calls with tools/call", bn: "client আগে tools/list চায়, তারপর tools/call করে" }, step: 5 },
    { text: { en: "Access decides what one tool call can do", bn: "একটা টুল কল কী করতে পারবে তা অ্যাক্সেস ঠিক করে" }, step: 6 },
  ],
  recap: {
    en: "Each new server adds one client and one arrow. The access of the database user decides what one tool call can do. Tool counts and rows are example numbers.",
    bn: "প্রতিটা নতুন server একটা client আর একটা তীর যোগ করে। ডেটাবেস ইউজারের অ্যাক্সেস ঠিক করে একটা টুল কল কী করতে পারবে। টুল আর সারির সংখ্যা উদাহরণ।",
  },
};
