import type { VisualDef } from "./defs.ts";

/** The text of the data-pipelines visual. The text length of 10,000 and the key sentence are example numbers. */
export const DEF: VisualDef = {
  id: "ai-data-pipelines",
  title: { en: "A document becomes chunks", bn: "একটা ডকুমেন্ট চাংক হয়ে যায়" },
  promise: {
    en: "Push a PDF through load, clean, chunk, enrich and tag, then drag the overlap and watch a sentence get cut or saved.",
    bn: "একটা PDF লোড, পরিষ্কার, চাংক, সমৃদ্ধ আর ট্যাগের ভেতর দিয়ে পাঠান, তারপর overlap টানুন আর দেখুন একটা বাক্য কাটা পড়ে বা বেঁচে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Load: one Document per page", bn: "লোড: পৃষ্ঠা প্রতি একটা Document" },
      body: {
        en: "A PDF loader reads the HR policy file. It makes one Document for each page, with source and page in the metadata.",
        bn: "একটা PDF loader HR পলিসি ফাইল পড়ে। সে প্রতিটা পৃষ্ঠার জন্য একটা Document বানায়, মেটাডেটায় থাকে source আর page।",
      },
      changed: [{ kind: "add", text: { en: "One Document per page", bn: "প্রতি পৃষ্ঠায় একটা Document" } }],
    },
    {
      title: { en: "Clean first", bn: "আগে পরিষ্কার" },
      body: {
        en: "The clean step drops hidden text and accepts files only from the HR folder, as OWASP advises. Dirty input never reaches the chunks.",
        bn: "পরিষ্কারের ধাপ লুকানো টেক্সট বাদ দেয়। OWASP-এর পরামর্শ মেনে শুধু HR ফোল্ডারের ফাইল নেয়। নোংরা ইনপুট চাংকে পৌঁছায় না।",
      },
      changed: [{ kind: "add", text: { en: "Hidden text dropped", bn: "লুকানো টেক্সট বাদ" } }],
    },
    {
      title: { en: "Chunk by size", bn: "আকার ধরে চাংক" },
      body: {
        en: "The splitter cuts the text into chunks of chunk_size 1000. With overlap 0, a sentence on the cut is split in two. Text length 10,000 is an example number.",
        bn: "splitter টেক্সটকে chunk_size 1000-এর চাংকে কাটে। overlap 0 হলে কাটার জায়গার বাক্য দুই টুকরো হয়। টেক্সটের দৈর্ঘ্য 10,000 একটা উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Chunks of 1000", bn: "1000-এর চাংক" } }, { kind: "add", text: { en: "Sentence cut in two", bn: "বাক্য দুই টুকরো" } }],
    },
    {
      title: { en: "Overlap: edges shared", bn: "ওভারল্যাপ: কিনারা শেয়ার" },
      body: {
        en: "Overlap repeats text at the edge of two chunks. Drag the slider: from 60 characters the sentence stays whole in chunk 2. The page uses 200. Example numbers.",
        bn: "Overlap দুটো চাংকের কিনারায় টেক্সট দুবার রাখে। স্লাইডার টানুন: 60 অক্ষর থেকে বাক্যটা চাংক 2-এ পুরো থাকে। পেজ 200 ব্যবহার করে। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Shared text at the edge", bn: "কিনারায় শেয়ার করা টেক্সট" } }, { kind: "change", text: { en: "Sentence whole from 60", bn: "60 থেকে বাক্য পুরো" } }],
    },
    {
      title: { en: "Enrich: add context", bn: "সমৃদ্ধ: প্রসঙ্গ যোগ" },
      body: {
        en: "A model writes a short context for each chunk, usually 50 to 100 tokens. It goes at the front, before embedding. “Staff get 20 days” now names its country.",
        bn: "একটা মডেল প্রতিটা চাংকের জন্য ছোট প্রসঙ্গ লেখে, সাধারণত 50 থেকে 100 টোকেন। এমবেডিংয়ের আগে সেটা সামনে বসে। এখন “Staff get 20 days” দেশের নাম বলে।",
      },
      changed: [{ kind: "add", text: { en: "Context in front of chunk", bn: "চাংকের সামনে প্রসঙ্গ" } }],
    },
    {
      title: { en: "Tag: metadata per chunk", bn: "ট্যাগ: প্রতি চাংকে মেটাডেটা" },
      body: {
        en: "Each chunk gets country, updated and audience metadata. Only HR staff can retrieve chunks tagged audience: hr. Every chunk goes to the vector store tagged.",
        bn: "প্রতিটা চাংক পায় country, updated আর audience মেটাডেটা। শুধু HR কর্মীরা audience: hr ট্যাগের চাংক পায়। প্রতিটা চাংক ট্যাগসহ ভেক্টর স্টোরে যায়।",
      },
      changed: [{ kind: "add", text: { en: "Every chunk tagged", bn: "প্রতিটা চাংক ট্যাগ করা" } }, { kind: "add", text: { en: "Stored with its tags", bn: "ট্যাগসহ স্টোরে" } }],
    },
    {
      title: { en: "Break it: hidden line", bn: "ভাঙুন: লুকানো লাইন" },
      body: {
        en: "A tester plants a file with white text on a white background. The clean step should drop it, or the answer should ignore it. Check this.",
        bn: "একজন টেস্টার সাদা ব্যাকগ্রাউন্ডে সাদা লেখাসহ একটা ফাইল রাখে। পরিষ্কারের ধাপের সেটা বাদ দেওয়া উচিত, নয়তো উত্তরের সেটা উপেক্ষা করা উচিত। এটা পরীক্ষা করুন।",
      },
      changed: [{ kind: "add", text: { en: "White-on-white test file", bn: "সাদা-সাদা টেস্ট ফাইল" } }, { kind: "change", text: { en: "Clean drops the line", bn: "পরিষ্কার লাইনটা বাদ দেয়" } }],
    },
  ],
  recap: {
    en: "A pipeline loads, cleans, chunks, enriches and tags. At overlap 0 a sentence on the cut is split in two. With overlap it stays whole, and there are a few more chunks. Text length is an example.",
    bn: "পাইপলাইন লোড, পরিষ্কার, চাংক, সমৃদ্ধ আর ট্যাগ করে। overlap 0 হলে কাটার জায়গার বাক্য দুই টুকরো হয়। overlap থাকলে বাক্য পুরো থাকে, আর চাংক কিছুটা বাড়ে। টেক্সটের দৈর্ঘ্য একটা উদাহরণ।",
  },
  learn: [
    { text: { en: "Why a pipeline cleans before it chunks", bn: "চাংকের আগে কেন পরিষ্কার করা হয়" }, step: 1 },
    { text: { en: "How chunk size cuts a sentence", bn: "চাংক সাইজ কীভাবে বাক্য কাটে" }, step: 2 },
    { text: { en: "What overlap saves, and what it costs", bn: "overlap কী বাঁচায়, আর তার দাম কী" }, step: 3 },
    { text: { en: "Why a chunk needs context", bn: "চাংকের কেন প্রসঙ্গ দরকার" }, step: 4 },
    { text: { en: "What metadata tags are for", bn: "মেটাডেটা ট্যাগ কীসের জন্য" }, step: 5 },
  ],
};
