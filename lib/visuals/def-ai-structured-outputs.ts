import type { VisualDef } from "./defs.ts";

/** The text of the structured-outputs visual. */
export const DEF: VisualDef = {
  id: "ai-structured-outputs",
  title: { en: "A schema makes the output parse", bn: "স্কিমা আউটপুটকে পার্স করার মতো করে" },
  promise: {
    en: "Compare plain text with schema-limited output, then see how a long answer still gets cut off.",
    bn: "সাধারণ টেক্সটের সাথে স্কিমা-সীমিত আউটপুট মেলান, তারপর দেখুন লম্বা উত্তর তবু কীভাবে কেটে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Free text bug report", bn: "সাধারণ টেক্সটে বাগ রিপোর্ট" },
      body: {
        en: "A tester pastes a bug report. Without help, the model answers in text written for a person. Code cannot read it safely.",
        bn: "একজন টেস্টার একটা বাগ রিপোর্ট পেস্ট করেন। সাহায্য ছাড়া মডেল মানুষের জন্য লেখা টেক্সটে উত্তর দেয়। কোড এটা নিরাপদে পড়তে পারে না।",
      },
      changed: [{ kind: "add", text: { en: "Bug report in, text out", bn: "রিপোর্ট ঢোকে, টেক্সট বের হয়" } }],
    },
    {
      title: { en: "Schema defines the shape", bn: "স্কিমা আকার ঠিক করে" },
      body: {
        en: "You give a JSON Schema with three required keys: title, severity and steps. Setting additionalProperties to false allows no other keys.",
        bn: "আপনি তিনটা দরকারি কী সহ একটা JSON Schema দেন: title, severity ও steps। additionalProperties-কে false করলে আর কোনো কী চলে না।",
      },
      changed: [{ kind: "add", text: { en: "Schema: 3 required keys", bn: "স্কিমা: 3টি দরকারি কী" } }],
    },
    {
      title: { en: "Output follows schema", bn: "আউটপুট স্কিমা মানে" },
      body: {
        en: "The API limits the model to text that matches the schema. The answer is JSON with title, severity and steps. The report needs about 900 tokens (example numbers).",
        bn: "API মডেলকে স্কিমার সাথে মেলে এমন টেক্সটে সীমিত রাখে। উত্তর হয় title, severity ও steps সহ JSON। রিপোর্টে প্রায় 900 টোকেন লাগে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "JSON with all 3 keys", bn: "3টি কী সহ JSON" } }, { kind: "add", text: { en: "Token counter: 900 (example)", bn: "টোকেন গণনা: 900 (উদাহরণ)" } }],
    },
    {
      title: { en: "Parser accepts it", bn: "পার্সার নেয়" },
      body: {
        en: "The parse step no longer fails on broken JSON. The parser reads each field, and a script creates a ticket from it.",
        bn: "পার্স ধাপ আর ভাঙা JSON-এ ব্যর্থ হয় না। পার্সার প্রতিটা ফিল্ড পড়ে, আর একটা স্ক্রিপ্ট তা থেকে টিকিট তৈরি করে।",
      },
      changed: [{ kind: "add", text: { en: "Parser accepts, ticket made", bn: "পার্সার নেয়, টিকিট হয়" } }],
    },
    {
      title: { en: "Enum case differs", bn: "enum-এর অক্ষর আলাদা" },
      body: {
        en: "The API does not guarantee the capital letters of enum values. A value such as “High” can come back for “high”. The script compares without case.",
        bn: "API enum মানের বড় হাতের অক্ষরের নিশ্চয়তা দেয় না। “high”-এর জায়গায় “High” আসতে পারে। স্ক্রিপ্ট অক্ষরের ছোট-বড় না দেখে তুলনা করে।",
      },
      changed: [{ kind: "change", text: { en: "severity: “High” not “high”", bn: "severity: “High”, “high” নয়" } }],
    },
    {
      title: { en: "Long report: cut off", bn: "লম্বা রিপোর্ট: কেটে যায়" },
      body: {
        en: "Drag max_tokens below 900 (example numbers). The response stops with stop_reason max_tokens, the JSON is cut, and it may not match the schema. Read stop_reason.",
        bn: "max_tokens 900-এর নিচে টানুন (উদাহরণ সংখ্যা)। রেসপন্স stop_reason max_tokens দিয়ে থামে, JSON কেটে যায়, আর স্কিমার সাথে না মিলতে পারে। stop_reason পড়ুন।",
      },
      changed: [{ kind: "add", text: { en: "max_tokens wall on the bar", bn: "বারে max_tokens দেয়াল" } }, { kind: "change", text: { en: "Below 900: cut, parse fails", bn: "900-এর নিচে: কাটা, পার্স ব্যর্থ" } }],
    },
    {
      title: { en: "Escape title first", bn: "আগে title escape করুন" },
      body: {
        en: "A valid shape is not a safe value. OWASP says to treat model output like user input and to encode it for where it is used. Escape the title before the ticket page shows it.",
        bn: "বৈধ আকার মানে নিরাপদ মান নয়। OWASP বলে, মডেলের আউটপুটকে ইউজারের ইনপুটের মতো ধরুন এবং ব্যবহারের জায়গার জন্য এনকোড করুন। টিকিট পেজে দেখানোর আগে title escape করুন।",
      },
      changed: [{ kind: "add", text: { en: "Title escaped before display", bn: "দেখানোর আগে title escape" } }],
    },
  ],
  learn: [
    { text: { en: "What a schema fixes: the shape", bn: "স্কিমা কী ঠিক করে: আকার" }, step: 1 },
    { text: { en: "Why the parser stops failing on broken JSON", bn: "পার্সার কেন ভাঙা JSON-এ ব্যর্থ হয় না" }, step: 3 },
    { text: { en: "Why enum case still needs a check", bn: "enum-এর অক্ষর কেন তবু যাচাই লাগে" }, step: 4 },
    { text: { en: "How max_tokens cuts a long answer", bn: "max_tokens কীভাবে লম্বা উত্তর কাটে" }, step: 5 },
    { text: { en: "Why you escape model output", bn: "মডেলের আউটপুট কেন escape করবেন" }, step: 6 },
  ],
  recap: {
    en: "A schema makes the output parse, but it does not make it true or safe. A low max_tokens still cuts a long answer, so read stop_reason. Token numbers here are examples.",
    bn: "স্কিমা আউটপুটকে পার্স করার মতো করে, কিন্তু সত্য বা নিরাপদ করে না। কম max_tokens তবু লম্বা উত্তর কাটে, তাই stop_reason পড়ুন। এখানকার টোকেন সংখ্যা উদাহরণ।",
  },
};
