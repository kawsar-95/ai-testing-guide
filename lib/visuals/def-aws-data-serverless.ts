import type { VisualDef } from "./defs.ts";

/** The text of the AWS Lambda visual. Run times and burst sizes are example numbers, not measured. */
export const DEF: VisualDef = {
  id: "aws-data-serverless",
  title: { en: "Cold start and scaling of a function", bn: "ফাংশনের কোল্ড স্টার্ট ও স্কেলিং" },
  promise: {
    en: "Send bursts of events at a Lambda function and see cold starts, reused environments and the timeout.",
    bn: "একটা Lambda ফাংশনে একসঙ্গে অনেক ইভেন্ট পাঠান আর দেখুন কোল্ড স্টার্ট, পুনর্ব্যবহার হওয়া এনভায়রনমেন্ট ও টাইমআউট।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "An event arrives", bn: "একটা ইভেন্ট আসে" },
      body: {
        en: "An event is a JSON document with data for your function. When the function is invoked, Lambda runs the handler with the event and a context. No environment exists yet.",
        bn: "ইভেন্ট হলো JSON ডকুমেন্ট, যাতে ফাংশনের ডেটা থাকে। ফাংশন চালু হলে Lambda event আর context দিয়ে handler চালায়। এখনো কোনো এনভায়রনমেন্ট নেই।",
      },
      changed: [{ kind: "add", text: { en: "One event, no environment", bn: "একটা ইভেন্ট, এনভায়রনমেন্ট নেই" } }],
    },
    {
      title: { en: "Init: a new environment", bn: "Init: নতুন এনভায়রনমেন্ট" },
      body: {
        en: "Lambda has to build a new execution environment. In the Init phase it starts extensions, bootstraps the runtime and runs the static code. This is a cold start. Init is limited to 10 seconds.",
        bn: "Lambda-কে নতুন execution environment বানাতে হয়। Init ধাপে সে extension চালায়, runtime bootstrap করে আর static code চালায়। এটাই কোল্ড স্টার্ট। Init সর্বোচ্চ 10 s।",
      },
      changed: [{ kind: "add", text: { en: "Environment 1: Init (cold start)", bn: "এনভায়রনমেন্ট 1: Init (কোল্ড স্টার্ট)" } }],
    },
    {
      title: { en: "Invoke runs the handler", bn: "Invoke handler চালায়" },
      body: {
        en: "The Invoke phase runs the handler and writes to the DynamoDB table. The timeout limits this phase; the default is 3 seconds. The run time here, 0.5 s, is an example number.",
        bn: "Invoke ধাপে handler চলে আর DynamoDB টেবিলে লেখে। টাইমআউট এই ধাপ সীমিত করে; ডিফল্ট 3 s। এখানে চলার সময় 0.5 s একটা নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Run 0.5 s of 3 s timeout", bn: "3 s টাইমআউটের 0.5 s চলা" } }, { kind: "add", text: { en: "Write to the table", bn: "টেবিলে লেখা" } }],
    },
    {
      title: { en: "The environment stays warm", bn: "এনভায়রনমেন্ট গরম থাকে" },
      body: {
        en: "After the call, Lambda keeps the environment for some time, in case another call comes. Objects outside the handler stay initialized. It does not keep it forever: Lambda ends environments every few hours.",
        bn: "কল শেষে আরেকটা কল আসতে পারে ভেবে Lambda এনভায়রনমেন্ট কিছু সময় রেখে দেয়। handler-এর বাইরের object initialized থাকে। চিরকাল নয়: Lambda প্রতি কয়েক ঘণ্টায় এগুলো বন্ধ করে।",
      },
      changed: [{ kind: "change", text: { en: "Environment 1 is warm", bn: "এনভায়রনমেন্ট 1 গরম" } }],
    },
    {
      title: { en: "Burst: more environments", bn: "বার্স্ট: আরও এনভায়রনমেন্ট" },
      body: {
        en: "Several events arrive at once. For each concurrent request Lambda provisions a separate environment. The warm one serves one call; every other call needs a new one. Move the slider. The burst sizes are example numbers.",
        bn: "একসঙ্গে কয়েকটা ইভেন্ট আসে। প্রতিটা concurrent অনুরোধের জন্য Lambda আলাদা এনভায়রনমেন্ট দেয়। গরমটা একটা কল সামলায়; বাকি প্রতিটার নতুন লাগে। স্লাইডার সরান। সংখ্যাগুলো নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "One environment per event", bn: "প্রতি ইভেন্টে একটা এনভায়রনমেন্ট" } }, { kind: "change", text: { en: "Cold starts: events minus 1", bn: "কোল্ড স্টার্ট: ইভেন্ট বিয়োগ 1" } }],
    },
    {
      title: { en: "Reuse beats cold start", bn: "পুনর্ব্যবহারই জেতে" },
      body: {
        en: "The same burst comes again. Every environment is warm, so every call skips Init. There are no new cold starts. Cold starts happen only while the number of environments grows.",
        bn: "একই বার্স্ট আবার আসে। সব এনভায়রনমেন্ট গরম, তাই প্রতিটা কল Init এড়িয়ে যায়। নতুন কোল্ড স্টার্ট নেই। কোল্ড স্টার্ট শুধু তখনই হয় যখন এনভায়রনমেন্টের সংখ্যা বাড়ে।",
      },
      changed: [{ kind: "change", text: { en: "New cold starts: 0", bn: "নতুন কোল্ড স্টার্ট: 0" } }, { kind: "add", text: { en: "Warm hits: every call", bn: "ওয়ার্ম হিট: প্রতিটা কল" } }],
    },
    {
      title: { en: "Timeout cuts the run", bn: "টাইমআউট চলা কেটে দেয়" },
      body: {
        en: "A slow call needs 4 s, an example number, but the timeout is 3 s. Lambda stops the run at the limit. When a function times out in the Invoke phase, Lambda resets the environment.",
        bn: "ধীর একটা কলের 4 s লাগে (নমুনা সংখ্যা), কিন্তু টাইমআউট 3 s। সীমায় পৌঁছে Lambda চলা থামায়। Invoke ধাপে টাইমআউট হলে Lambda এনভায়রনমেন্ট reset করে।",
      },
      changed: [{ kind: "add", text: { en: "Run cut at 3 s", bn: "3 s-এ চলা কাটা" } }, { kind: "change", text: { en: "That environment is reset", bn: "ওই এনভায়রনমেন্ট reset" } }],
    },
    {
      title: { en: "Break it: no permission", bn: "ভাঙুন: অনুমতি নেই" },
      body: {
        en: "The execution role grants the function permission to reach AWS services. Lambda assumes it on each invoke. Take away the table permission from the role and the write to DynamoDB is refused.",
        bn: "execution role ফাংশনকে AWS service ধরার অনুমতি দেয়। প্রতি invoke-এ Lambda এটা assume করে। role থেকে টেবিলের অনুমতি সরালে DynamoDB-তে লেখা প্রত্যাখ্যাত হয়।",
      },
      changed: [{ kind: "change", text: { en: "Role lacks table permission", bn: "role-এ টেবিলের অনুমতি নেই" } }, { kind: "change", text: { en: "Write is refused", bn: "লেখা প্রত্যাখ্যাত" } }],
    },
  ],
  learn: [
    { text: { en: "What Init and Invoke each do", bn: "Init আর Invoke প্রতিটা কী করে" }, step: 2 },
    { text: { en: "Why an environment is reused", bn: "এনভায়রনমেন্ট কেন পুনর্ব্যবহার হয়" }, step: 3 },
    { text: { en: "Why a burst makes cold starts", bn: "বার্স্টে কেন কোল্ড স্টার্ট হয়" }, step: 4 },
    { text: { en: "What the timeout and the role do", bn: "টাইমআউট ও role কী করে" }, step: 7 },
  ],
  recap: {
    en: "A cold start builds a new environment; a warm call reuses one. A burst needs one environment per concurrent call, then reuse is free. The timeout cuts slow runs; the role gates the table. Run times and burst sizes are example numbers.",
    bn: "কোল্ড স্টার্ট নতুন এনভায়রনমেন্ট বানায়; গরম কল পুরোনোটা ব্যবহার করে। বার্স্টে প্রতি concurrent কলে একটা এনভায়রনমেন্ট লাগে, তারপর পুনর্ব্যবহার বিনামূল্যে। টাইমআউট ধীর কল কাটে; role টেবিলের পাহারাদার। সময় ও বার্স্টের সংখ্যা নমুনা।",
  },
};
