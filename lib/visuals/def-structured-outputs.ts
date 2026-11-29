import type { VisualDef } from "./defs.ts";

/** The text of the structured-outputs visual. */
export const DEF: VisualDef = {
  id: "structured-outputs",
  title: { en: "Three checks for a model's JSON", bn: "মডেলের JSON-এর তিনটা চেক" },
  promise: {
    en: "Send a reply through parse, schema and meaning checks, and see which bad reply each one catches.",
    bn: "একটা উত্তরকে parse, schema আর অর্থের চেকের ভেতর দিয়ে পাঠান, আর দেখুন কোন চেক কোন ভুল উত্তর ধরে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A reply arrives", bn: "একটা উত্তর আসে" },
      body: {
        en: "The model sends back JSON. It looks fine. Your code must check it in three layers before it trusts it. The sample replies here are examples.",
        bn: "মডেল JSON ফেরত পাঠায়। দেখতে ঠিকই লাগে। ভরসা করার আগে আপনার কোডকে তিন স্তরে চেক করতে হবে। এখানকার নমুনা উত্তরগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Reply with order_id 0000", bn: "order_id 0000 সহ উত্তর" } }],
    },
    {
      title: { en: "Check the stop reason", bn: "থামার কারণ দেখুন" },
      body: {
        en: "Check why the reply stopped before you check what it says. Here stop_reason is end_turn (an example value), so the reply is complete.",
        bn: "উত্তরে কী লেখা আছে দেখার আগে দেখুন কেন থেমেছে। এখানে stop_reason হলো end_turn (উদাহরণ মান), তাই উত্তর সম্পূর্ণ।",
      },
      changed: [{ kind: "add", text: { en: "stop_reason: end_turn", bn: "থামার কারণ: end_turn" } }],
    },
    {
      title: { en: "Layer 1: parse", bn: "স্তর ১: parse" },
      body: {
        en: "Is the output valid JSON at all? This reply parses, so it passes the first gate.",
        bn: "আউটপুট আদৌ বৈধ JSON কি না? এই উত্তর parse হয়, তাই প্রথম গেট পার হয়।",
      },
      changed: [{ kind: "add", text: { en: "Gate 1 passed: valid JSON", bn: "গেট ১ পার: বৈধ JSON" } }],
    },
    {
      title: { en: "Layer 2: schema", bn: "স্তর ২: schema" },
      body: {
        en: "Do the types and required fields match? Both keys are there and both are strings, so the second gate opens too.",
        bn: "টাইপ আর আবশ্যিক field মেলে কি না? দুটো key-ই আছে আর দুটোই string, তাই দ্বিতীয় গেটও খোলে।",
      },
      changed: [{ kind: "add", text: { en: "Gate 2 passed: schema ok", bn: "গেট ২ পার: schema ঠিক" } }],
    },
    {
      title: { en: "Layer 3: meaning", bn: "স্তর ৩: অর্থ" },
      body: {
        en: "Are the values sensible for this request? Order 0000 does not exist. It passed every schema check, but this gate catches it.",
        bn: "মানগুলো এই অনুরোধের জন্য যুক্তিসঙ্গত কি না? অর্ডার 0000 নেই। সব schema চেকে পাস করেছে, কিন্তু এই গেট ধরে ফেলে।",
      },
      changed: [{ kind: "add", text: { en: "Gate 3 fails: unknown order id", bn: "গেট ৩ ব্যর্থ: অজানা order id" } }],
    },
    {
      title: { en: "Cut-off reply", bn: "কেটে যাওয়া উত্তর" },
      body: {
        en: "A reply that hits the token limit stops mid-JSON. The stop reason says max_tokens, and parse fails with a confusing error. In either mode.",
        bn: "token সীমায় পৌঁছানো উত্তর JSON-এর মাঝখানে থেমে যায়। থামার কারণ বলে max_tokens, আর parse বিভ্রান্তিকর error দিয়ে ব্যর্থ হয়। দুই মোডেই।",
      },
      changed: [{ kind: "change", text: { en: "stop_reason: max_tokens", bn: "থামার কারণ: max_tokens" } }, { kind: "add", text: { en: "Gate 1 fails: cut off", bn: "গেট ১ ব্যর্থ: কেটে গেছে" } }],
    },
    {
      title: { en: "Right tool, wrong order", bn: "ঠিক টুল, ভুল অর্ডার" },
      body: {
        en: "With tool use, check the tool and the arguments apart. cancel_order is the right tool, but the order id is 1002, not 1001 (example). Only layer 3 sees it.",
        bn: "tool use-এ টুল আর arguments আলাদা করে দেখুন। cancel_order সঠিক টুল, কিন্তু order id 1001 নয়, 1002 (উদাহরণ)। শুধু স্তর ৩ এটা ধরে।",
      },
      changed: [{ kind: "add", text: { en: "Tool call: cancel_order", bn: "টুল কল: cancel_order" } }, { kind: "add", text: { en: "Wrong order id", bn: "ভুল order id" } }],
    },
    {
      title: { en: "What the mode changes", bn: "মোড কী বদলায়" },
      body: {
        en: "Try both modes. In JSON mode the model picks the keys, so an invented eta field fails layer 2. With a schema it cannot, but layer 3 still fails.",
        bn: "দুই মোডই চালান। JSON mode-এ model নিজে key বাছে, তাই বানানো eta field স্তর ২-এ ব্যর্থ হয়। schema থাকলে তা হয় না, কিন্তু স্তর ৩ তবু ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Invented field: eta", bn: "বানানো field: eta" } }, { kind: "change", text: { en: "Schema mode: fails at layer 3", bn: "schema মোড: স্তর ৩-এ ব্যর্থ" } }],
    },
  ],
  learn: [
    { text: { en: "The three layers: parse, schema, meaning", bn: "তিন স্তর: parse, schema, অর্থ" }, step: 4 },
    { text: { en: "Why a schema-valid reply can still be wrong", bn: "schema-বৈধ উত্তরও কেন ভুল হতে পারে" }, step: 4 },
    { text: { en: "Why to check the stop reason first", bn: "কেন আগে থামার কারণ দেখতে হয়" }, step: 5 },
    { text: { en: "What JSON mode and a schema each guarantee", bn: "JSON mode আর schema প্রতিটা কী নিশ্চিত করে" }, step: 7 },
  ],
  recap: {
    en: "Parse, schema and meaning are three separate checks. A schema keeps out bad types and invented keys, but only layer 3 catches a wrong order id.",
    bn: "parse, schema আর অর্থ তিনটা আলাদা চেক। schema ভুল টাইপ আর বানানো key ঠেকায়, কিন্তু ভুল order id ধরে শুধু স্তর ৩।",
  },
};
