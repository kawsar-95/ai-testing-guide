import type { VisualDef } from "./defs.ts";

/** The text of the chatbot-ui-wait visual. The answer times are example numbers. */
export const DEF: VisualDef = {
  id: "chatbot-ui-wait",
  title: { en: "Wait for the answer, never sleep", bn: "উত্তরের জন্য অপেক্ষা করুন, ঘুমাবেন না" },
  promise: {
    en: "Drag the answer time and see a fixed sleep fail while a condition wait adapts.",
    bn: "উত্তরের সময় টেনে দেখুন: নির্দিষ্ট sleep ব্যর্থ হয়, আর শর্তের অপেক্ষা নিজেকে মানিয়ে নেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Send a message", bn: "বার্তা পাঠান" },
      body: {
        en: "The test fills the box and clicks Send. The message appears in the transcript. The answer time is not fixed: drag the slider (example numbers).",
        bn: "টেস্ট বক্স ভরে Send চাপে। বার্তা transcript-এ দেখা যায়। উত্তরের সময় নির্দিষ্ট নয়: স্লাইডার টানুন (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Message in the transcript", bn: "transcript-এ বার্তা" } }],
    },
    {
      title: { en: "The button locks", bn: "বাটন তালা পড়ে" },
      body: {
        en: "The input clears and the send button is disabled while the request is in flight. The request goes out.",
        bn: "input খালি হয়, আর request চলাকালীন send বাটন disabled থাকে। request চলে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Input empty, button disabled", bn: "input খালি, বাটন disabled" } }],
    },
    {
      title: { en: "The answer streams", bn: "উত্তর stream হয়" },
      body: {
        en: "The answer arrives piece by piece and the bubble grows. The streaming indicator shows until the last piece. The time it takes changes with the answer.",
        bn: "উত্তর টুকরো টুকরো আসে আর বাবল বড় হয়। শেষ টুকরো পর্যন্ত streaming indicator দেখা যায়। সময় উত্তর অনুযায়ী বদলায়।",
      },
      changed: [{ kind: "add", text: { en: "Streaming indicator", bn: "স্ট্রিমিং ইন্ডিকেটর" } }, { kind: "add", text: { en: "Bubble grows", bn: "বাবল বাড়ে" } }],
    },
    {
      title: { en: "A fixed sleep", bn: "নির্দিষ্ট sleep" },
      body: {
        en: "wait_for_timeout(5000) waits 5 s, then reads. A fast answer wastes the rest. A slow answer is still streaming: the test reads half a text.",
        bn: "wait_for_timeout(5000) ৫ সেকেন্ড অপেক্ষা করে, তারপর পড়ে। দ্রুত উত্তরে বাকি সময় নষ্ট হয়। ধীর উত্তর তখনো আসছে: টেস্ট অর্ধেক লেখা পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Sleep bar: always 5 s", bn: "sleep বার: সবসময় 5 s" } }, { kind: "add", text: { en: "Wasted time or cut-off text", bn: "নষ্ট সময় বা কাটা লেখা" } }],
    },
    {
      title: { en: "Wait for a condition", bn: "শর্তের জন্য অপেক্ষা" },
      body: {
        en: "The web-first assertion retries until the streaming indicator is gone or the timeout runs out. The page's helper uses 30 s. It ends when the answer ends.",
        bn: "web-first assertion আবার চেষ্টা করে, যতক্ষণ streaming indicator না যায় বা timeout শেষ না হয়। পেজের helper ৩০ সেকেন্ড নেয়। উত্তর শেষ হলেই এটা শেষ।",
      },
      changed: [{ kind: "add", text: { en: "Wait bar ends with the answer", bn: "উত্তর শেষে wait বার শেষ" } }, { kind: "change", text: { en: "Button enabled again", bn: "বাটন আবার চালু" } }],
    },
    {
      title: { en: "Enter pressed twice", bn: "Enter দুইবার" },
      body: {
        en: "The user presses Enter twice. A disabled button is not enough for the keyboard, so the handler also guards on the pending state. One message goes out.",
        bn: "ব্যবহারকারী দুইবার Enter চাপে। disabled বাটন keyboard-এর জন্য যথেষ্ট নয়, তাই handler-ও pending state দিয়ে guard করে। একটা বার্তাই যায়।",
      },
      changed: [{ kind: "add", text: { en: "Second Enter blocked", bn: "দ্বিতীয় Enter আটকানো" } }],
    },
    {
      title: { en: "A long answer scrolls", bn: "লম্বা উত্তর scroll" },
      body: {
        en: "A long answer must scroll the transcript to the bottom. The test waits for the end, then checks that the last message is visible.",
        bn: "লম্বা উত্তরে transcript নিচে scroll হতে হবে। টেস্ট শেষ পর্যন্ত অপেক্ষা করে, তারপর দেখে শেষ বার্তা দৃশ্যমান।",
      },
      changed: [{ kind: "add", text: { en: "Scrolled to the last message", bn: "শেষ বার্তায় scroll" } }],
    },
  ],
  recap: {
    en: "A fixed sleep is a guess: it wastes time on a fast answer and fails on a slow one. A wait for a condition ends when the answer ends. The times here are example numbers.",
    bn: "নির্দিষ্ট sleep একটা অনুমান: দ্রুত উত্তরে সময় নষ্ট করে, ধীর উত্তরে ব্যর্থ হয়। শর্তের অপেক্ষা উত্তর শেষ হলেই শেষ হয়। এখানকার সময়গুলো উদাহরণ সংখ্যা।",
  },
  learn: [
    { text: { en: "Why a fixed sleep is a guess", bn: "নির্দিষ্ট sleep কেন অনুমান" }, step: 3 },
    { text: { en: "What a web-first wait does", bn: "web-first অপেক্ষা কী করে" }, step: 4 },
    { text: { en: "How to stop a double send", bn: "double send কীভাবে আটকাবেন" }, step: 5 },
    { text: { en: "What to check after a long answer", bn: "লম্বা উত্তরের পর কী দেখবেন" }, step: 6 },
  ],
};
