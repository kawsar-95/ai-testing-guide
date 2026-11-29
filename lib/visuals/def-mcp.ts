import type { VisualDef } from "./defs.ts";

/** The text of the MCP visual. The tool counts are example numbers: the page gives none. */
export const DEF: VisualDef = {
  id: "mcp",
  title: { en: "MCP: one host, many servers", bn: "MCP: একটা host, অনেক server" },
  promise: {
    en: "Watch a host make one client for each server, list tools, call one, and get a result. Then change the number of servers.",
    bn: "দেখুন host প্রতিটা server-এর জন্য একটা করে client বানায়, tool-এর তালিকা নেয়, একটা চালায় আর ফল পায়। তারপর server-এর সংখ্যা বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Meet the host", bn: "host-এর সাথে পরিচয়" },
      body: {
        en: "The host is the AI application, with the model inside. Servers are programs that give context. The files server runs on this machine. The others are remote. Use the slider to pick how many servers.",
        bn: "Host হলো AI অ্যাপ্লিকেশন, ভেতরে model থাকে। Server হলো যে program context দেয়। files server এই মেশিনেই চলে, বাকিগুলো দূরে (remote)। স্লাইডারে server-এর সংখ্যা বাছুন।",
      },
      changed: [{ kind: "add", text: { en: "Host and servers", bn: "host আর server" } }],
    },
    {
      title: { en: "One client each", bn: "প্রতি server-এ একটা client" },
      body: {
        en: "The host creates one client for each server. Each client keeps its own connection. stdio links the local server. Streamable HTTP links the remote ones.",
        bn: "Host প্রতিটা server-এর জন্য একটা করে client বানায়। প্রতিটা client-এর নিজস্ব connection থাকে। stdio local server-কে যুক্ত করে, Streamable HTTP remote server-গুলোকে।",
      },
      changed: [{ kind: "add", text: { en: "One client per server", bn: "প্রতি server-এ একটা client" } }],
    },
    {
      title: { en: "List the tools", bn: "tool-এর তালিকা" },
      body: {
        en: "Each client sends tools/list. Each server answers with its tools. The host now sees the sum of all the tools. The count of 4 tools per server is an example number.",
        bn: "প্রতিটা client tools/list পাঠায়। প্রতিটা server তার tool-গুলো জানায়। Host এখন সব tool-এর যোগফল দেখে। প্রতি server-এ 4টা tool একটা নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Tools listed (example: 4 each)", bn: "tool-এর তালিকা (নমুনা: ৪টা করে)" } }],
    },
    {
      title: { en: "Model picks a tool", bn: "model একটা tool বাছে" },
      body: {
        en: "Tools are model-controlled. The model picks a tool from the list, and the arguments to use. MCP does not say how the host uses the model.",
        bn: "Tool model-controlled। Model তালিকা থেকে একটা tool আর তার argument বাছে। Host কীভাবে model ব্যবহার করবে, তা MCP বলে না।",
      },
      changed: [{ kind: "add", text: { en: "Model chooses tool + arguments", bn: "model বাছে tool + argument" } }],
    },
    {
      title: { en: "You say yes", bn: "আপনি অনুমতি দেন" },
      body: {
        en: "A tool is arbitrary code. The host must get your consent before it runs one. MCP cannot force this at the protocol level. The host does it.",
        bn: "Tool মানে যেকোনো code। চালানোর আগে host-কে আপনার সম্মতি নিতে হয়। MCP protocol স্তরে এটা চাপাতে পারে না, host করে।",
      },
      changed: [{ kind: "add", text: { en: "Host asks for consent", bn: "host সম্মতি চায়" } }],
    },
    {
      title: { en: "Send tools/call", bn: "tools/call পাঠান" },
      body: {
        en: "After you approve, the client sends tools/call to its server. The message names the tool and gives the arguments. It uses JSON-RPC 2.0.",
        bn: "আপনি অনুমতি দিলে client তার server-এ tools/call পাঠায়। বার্তায় tool-এর নাম আর argument থাকে। এটা JSON-RPC 2.0 ব্যবহার করে।",
      },
      changed: [{ kind: "add", text: { en: "Request: tools/call", bn: "অনুরোধ: tools/call" } }],
    },
    {
      title: { en: "Result comes back", bn: "ফল ফিরে আসে" },
      body: {
        en: "The server runs the tool and returns the result. The client hands it to the host, and the model reads it. A bad input gives a result with isError: true, so the model can retry.",
        bn: "Server tool চালিয়ে ফল ফেরত দেয়। Client সেটা host-কে দেয় আর model পড়ে। ভুল input দিলে isError: true-সহ ফল আসে, তাই model আবার চেষ্টা করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Response: result", bn: "উত্তর: ফল" } }, { kind: "change", text: { en: "Round trips: one more", bn: "যাওয়া-আসা: আরও একটা" } }],
    },
    {
      title: { en: "One protocol, many servers", bn: "একটা protocol, অনেক server" },
      body: {
        en: "Every server speaks the same protocol, so the host builds the connection once. More servers mean more clients and more tools. Drag the slider to see it. Tool counts are examples.",
        bn: "সব server একই protocol বলে, তাই host একবারই connection বানায়। বেশি server মানে বেশি client আর বেশি tool। স্লাইডার টেনে দেখুন। tool-এর সংখ্যা নমুনা।",
      },
      changed: [{ kind: "change", text: { en: "Tools = servers × tools each", bn: "tool = server × প্রতিটার tool" } }],
    },
  ],
  learn: [
    { text: { en: "The host makes one client for each server", bn: "host প্রতি server-এ একটা client বানায়" }, step: 1 },
    { text: { en: "tools/list gets the tools", bn: "tools/list দিয়ে tool-এর তালিকা মেলে" }, step: 2 },
    { text: { en: "The model picks the tool; you approve", bn: "model tool বাছে, আপনি অনুমতি দেন" }, step: 4 },
    { text: { en: "tools/call runs it and returns a result", bn: "tools/call tool চালিয়ে ফল আনে" }, step: 6 },
  ],
  recap: {
    en: "One protocol connects one host to many servers. The client lists tools with tools/list and runs one with tools/call. The tool counts here are examples.",
    bn: "একটা protocol একটা host-কে অনেক server-এর সাথে যুক্ত করে। Client tools/list দিয়ে তালিকা নেয় আর tools/call দিয়ে একটা tool চালায়। এখানকার tool-এর সংখ্যা নমুনা।",
  },
};
