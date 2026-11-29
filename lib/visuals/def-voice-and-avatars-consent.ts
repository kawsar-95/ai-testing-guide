import type { VisualDef } from "./defs.ts";

/** The text of the voice-and-avatars-consent visual. The "3 checks" count is an example model. */
export const DEF: VisualDef = {
  id: "voice-and-avatars-consent",
  title: { en: "Consent gate for clones and avatars", bn: "ক্লোন ও avatar-এর জন্য সম্মতির গেট" },
  promise: {
    en: "Ask to clone a voice, then switch consent off and see the whole chain stop before any audio is made.",
    bn: "একটা ভয়েস ক্লোনের অনুরোধ করুন, তারপর সম্মতি বন্ধ করুন আর দেখুন কোনো অডিও তৈরির আগেই পুরো চেইন থেমে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Request a voice clone", bn: "ভয়েস ক্লোনের অনুরোধ" },
      body: {
        en: "Someone asks to clone a voice or make an avatar. A model can copy one real voice, so the product must not just say yes.",
        bn: "কেউ একটা ভয়েস ক্লোন বা avatar বানাতে চায়। একটা মডেল একটা আসল কণ্ঠ নকল করতে পারে, তাই প্রোডাক্ট সরাসরি হ্যাঁ বলবে না।",
      },
      changed: [{ kind: "add", text: { en: "A clone request", bn: "একটা ক্লোনের অনুরোধ" } }],
    },
    {
      title: { en: "Verify the owner", bn: "মালিককে যাচাই করুন" },
      body: {
        en: "ElevenLabs Professional Voice Clones need a verification step. It confirms the voice belongs to you. They can only clone your own voice.",
        bn: "ElevenLabs-এর Professional Voice Clone-এ একটা যাচাই ধাপ লাগে। এটা নিশ্চিত করে ভয়েসটা আপনার। এটা শুধু নিজের ভয়েস ক্লোন করতে পারে।",
      },
      changed: [{ kind: "add", text: { en: "Check 1 of 3: verified", bn: "চেক ১ / 3: যাচাই হয়েছে" } }],
    },
    {
      title: { en: "Record consent", bn: "সম্মতি রেকর্ড করুন" },
      body: {
        en: "HeyGen asks for a short consent video for every video-based Digital Twin. The person records it and reads the given text exactly. Switch consent off to see the stop.",
        bn: "HeyGen প্রতিটা ভিডিও-ভিত্তিক Digital Twin-এর জন্য একটা ছোট consent video চায়। মানুষটি নিজে রেকর্ড করেন ও দেওয়া লেখা হুবহু পড়েন। সম্মতি বন্ধ করে থামা দেখুন।",
      },
      changed: [
        { kind: "add", text: { en: "Check 2 of 3: consent", bn: "চেক ২ / 3: সম্মতি" } },
        { kind: "change", text: { en: "No consent: the flow stops here", bn: "সম্মতি না থাকলে এখানেই থামে" } },
      ],
    },
    {
      title: { en: "Model makes audio", bn: "মডেল অডিও বানায়" },
      body: {
        en: "Only now does the TTS model run. Text, a voice and settings go in, and an audio file comes out. With no consent, this never starts.",
        bn: "শুধু এখন TTS মডেল চলে। টেক্সট, ভয়েস ও সেটিং ঢোকে, আর একটা অডিও ফাইল বের হয়। সম্মতি না থাকলে এটা কখনও শুরুই হয় না।",
      },
      changed: [{ kind: "add", text: { en: "TTS model makes 1 audio file", bn: "TTS মডেল ১টা অডিও ফাইল বানায়" } }],
    },
    {
      title: { en: "Pick the format", bn: "ফরম্যাট বাছুন" },
      body: {
        en: "ElevenLabs returns mp3 by default. For a phone system, pick μ-law at 8 kHz, a format made for telephony. This example picks the default.",
        bn: "ElevenLabs ডিফল্টভাবে mp3 দেয়। ফোন সিস্টেমের জন্য 8 kHz-এ μ-law বাছুন, যা টেলিফোনির জন্য বানানো। এই উদাহরণে ডিফল্ট বাছা হয়েছে।",
      },
      changed: [{ kind: "add", text: { en: "Format: mp3 (default)", bn: "ফরম্যাট: mp3 (ডিফল্ট)" } }],
    },
    {
      title: { en: "Add the AI label", bn: "AI লেবেল যোগ করুন" },
      body: {
        en: "The rule for voices and faces: always tell people they are AI. The EU AI Act says deep fakes must be clearly labelled. In this model, the label is check 3.",
        bn: "কণ্ঠ ও মুখের নিয়ম: মানুষকে সবসময় জানান যে এটা AI। EU AI Act বলে deep fake স্পষ্টভাবে লেবেল করতে হবে। এই মডেলে লেবেল হলো চেক 3।",
      },
      changed: [{ kind: "add", text: { en: "Check 3 of 3: AI label", bn: "চেক ৩ / 3: AI লেবেল" } }],
    },
    {
      title: { en: "Publish", bn: "প্রকাশ করুন" },
      body: {
        en: "All 3 checks passed, so the clone can go out. The check count is an example model of the page's advice, not a vendor's exact flow.",
        bn: "3টা চেকই পাস হয়েছে, তাই ক্লোন বের হতে পারে। চেকের সংখ্যা পেজের পরামর্শের একটা উদাহরণ মডেল, কোনো ভেন্ডরের হুবহু প্রবাহ নয়।",
      },
      changed: [
        { kind: "add", text: { en: "Published with the AI label", bn: "AI লেবেলসহ প্রকাশিত" } },
        { kind: "change", text: { en: "Public without a label: 0", bn: "লেবেল ছাড়া প্রকাশ: 0" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why a voice clone needs the owner's consent", bn: "ভয়েস ক্লোনে মালিকের সম্মতি কেন লাগে" }, step: 2 },
    { text: { en: "Why consent comes before any audio", bn: "কোনো অডিওর আগেই সম্মতি কেন আসে" }, step: 3 },
    { text: { en: "Which audio format fits a phone system", bn: "ফোন সিস্টেমের জন্য কোন অডিও ফরম্যাট মানায়" }, step: 4 },
    { text: { en: "Why every AI voice gets a label", bn: "প্রতিটা AI ভয়েসে কেন লেবেল থাকে" }, step: 5 },
  ],
  recap: {
    en: "Without consent the chain stops at the consent check and no audio is made. With it, the audio is made, labelled as AI, and published. The check count is an example model.",
    bn: "সম্মতি না থাকলে চেইন সম্মতির চেকেই থেমে যায় আর কোনো অডিও তৈরি হয় না। থাকলে অডিও তৈরি হয়, AI হিসেবে লেবেল পায় ও প্রকাশিত হয়। চেকের সংখ্যা একটা উদাহরণ মডেল।",
  },
};
