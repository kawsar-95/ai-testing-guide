import type { VisualDef } from "./defs.ts";

/** The text of the tool calling visual. */
export const DEF: VisualDef = {
  id: "harness-tool-calling",
  title: { en: "One tool call, step by step", bn: "একটা টুল কল, ধাপে ধাপে" },
  promise: {
    en: "Follow a get_order request from the model to the harness and back, with the id intact. Then make the tool fail.",
    bn: "একটা get_order অনুরোধ মডেল থেকে harness-এ আর ফেরত যেতে অনুসরণ করুন, id ঠিক রেখে। তারপর টুলটা ব্যর্থ করান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Define the tool", bn: "টুল ঠিক করুন" },
      body: {
        en: "A tool definition has three fields: name, description and input_schema. The model does not run the tool. Your application does.",
        bn: "টুল ডেফিনিশনে তিনটা ফিল্ড থাকে: name, description আর input_schema। মডেল টুল চালায় না। আপনার অ্যাপ্লিকেশন চালায়।",
      },
      changed: [{ kind: "add", text: { en: "get_order, 3 fields", bn: "get_order, ৩টা ফিল্ড" } }],
    },
    {
      title: { en: "Model reads it", bn: "মডেল পড়ে" },
      body: {
        en: "The model reads the request and the description. From these it decides when to ask for get_order.",
        bn: "মডেল অনুরোধ আর description পড়ে। এ থেকে সে ঠিক করে কখন get_order চাইবে।",
      },
      changed: [{ kind: "add", text: { en: "Model reads the description", bn: "মডেল description পড়ে" } }],
    },
    {
      title: { en: "Model asks: tool_use", bn: "মডেল চায়: tool_use" },
      body: {
        en: "The model stops with stop_reason tool_use. The tool_use block has an id, toolu_01A, the name get_order and the input order_id A-1001.",
        bn: "মডেল থামে, থামার কারণ tool_use। tool_use ব্লকে আছে id toolu_01A, নাম get_order আর input order_id A-1001।",
      },
      changed: [{ kind: "add", text: { en: "tool_use with id toolu_01A", bn: "id toolu_01A-সহ tool_use" } }],
    },
    {
      title: { en: "Harness checks input", bn: "Harness ইনপুট দেখে" },
      body: {
        en: "Without strict: true the input can still be invalid, so the harness validates it before it runs anything. This check is your job.",
        bn: "strict: true ছাড়া input ভুল হতে পারে, তাই কিছু চালানোর আগে harness সেটা যাচাই করে। এই চেক আপনার কাজ।",
      },
      changed: [{ kind: "add", text: { en: "Validate order_id", bn: "order_id যাচাই" } }],
    },
    {
      title: { en: "Tool runs", bn: "টুল চলে" },
      body: {
        en: "The harness runs the tool with that name and that input. Use the switch: the order service answers delivered, or it fails. The failure is an example.",
        bn: "Harness ওই নাম আর ওই input দিয়ে টুল চালায়। সুইচ ব্যবহার করুন: order সার্ভিস delivered বলে, নয়তো ব্যর্থ হয়। ব্যর্থতাটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Tool result: delivered or error", bn: "টুলের ফল: delivered বা এরর" } }],
    },
    {
      title: { en: "tool_result returns", bn: "tool_result ফেরে" },
      body: {
        en: "The harness sends a new user message with a tool_result. Its tool_use_id is toolu_01A, so the model knows which request it answers. A failure sets is_error to true.",
        bn: "Harness একটা নতুন user মেসেজে tool_result পাঠায়। এর tool_use_id হলো toolu_01A, তাই মডেল জানে এটা কোন অনুরোধের উত্তর। ব্যর্থ হলে is_error হয় true।",
      },
      changed: [{ kind: "add", text: { en: "tool_use_id equals the id", bn: "tool_use_id আর id এক" } }, { kind: "change", text: { en: "Failure: is_error true", bn: "ব্যর্থতা: is_error true" } }],
    },
    {
      title: { en: "Model replies", bn: "মডেল উত্তর দেয়" },
      body: {
        en: "Delivered: the model writes “Your order was delivered.” With is_error it can call the tool again or tell the user. The retry count is an example.",
        bn: "Delivered হলে মডেল লেখে “Your order was delivered.”। is_error হলে সে আবার টুল চাইতে পারে বা ব্যবহারকারীকে জানাতে পারে। আবার চেষ্টার সংখ্যা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "The reply, or a retry", bn: "উত্তর, বা আবার চেষ্টা" } }],
    },
    {
      title: { en: "Cap the retries", bn: "চেষ্টার সীমা দিন" },
      body: {
        en: "Limit how many retries your loop allows. Example numbers: a cap of 3. When the cap is reached, the model tells the user what happened.",
        bn: "আপনার লুপ কতবার আবার চেষ্টা করতে দেবে, তার সীমা দিন। উদাহরণ সংখ্যা: সীমা 3। সীমায় পৌঁছালে মডেল ব্যবহারকারীকে জানায়।",
      },
      changed: [{ kind: "add", text: { en: "Retry cap: 3 (example)", bn: "চেষ্টার সীমা: 3 (উদাহরণ)" } }],
    },
  ],
  learn: [
    { text: { en: "What a tool definition holds", bn: "টুল ডেফিনিশনে কী থাকে" }, step: 0 },
    { text: { en: "Why the model never runs the tool", bn: "মডেল কেন নিজে টুল চালায় না" }, step: 3 },
    { text: { en: "How tool_use_id matches a result to its request", bn: "tool_use_id কীভাবে ফলকে অনুরোধের সাথে মেলায়" }, step: 5 },
    { text: { en: "What is_error lets the model do", bn: "is_error মডেলকে কী করতে দেয়" }, step: 6 },
  ],
  recap: {
    en: "The model asks with tool_use and an id. The harness checks, runs the tool and answers with tool_result and the same id. On failure it sets is_error, and the loop caps the retries.",
    bn: "মডেল tool_use আর একটা id দিয়ে চায়। Harness যাচাই করে, টুল চালায় আর একই id-সহ tool_result দিয়ে উত্তর দেয়। ব্যর্থ হলে সে is_error সেট করে, আর লুপ আবার চেষ্টার সীমা দেয়।",
  },
};
