import type { VisualDef } from "./defs.ts";

/** The text of the advanced RAG failures visual. */
export const DEF: VisualDef = {
  id: "advanced-rag-failures",
  title: { en: "Three questions find the RAG failure", bn: "তিনটা প্রশ্নে RAG-এর ব্যর্থতা ধরা পড়ে" },
  promise: {
    en: "Walk six failures through retrieved? in context? used? and see which column breaks.",
    bn: "ছয়টা ব্যর্থতাকে ফেরত এসেছে? প্রম্পটে আছে? ব্যবহার হয়েছে? — এই তিন প্রশ্নে যাচাই করুন আর দেখুন কোন কলাম ভাঙে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Three questions", bn: "তিনটা প্রশ্ন" },
      body: {
        en: "Each failure leaves a signature in the trace. Three columns are three tests: did retrieval get it, did the context have it, did the answer use it? The row shows which one failed.",
        bn: "প্রতিটা ব্যর্থতা trace-এ নিজের চিহ্ন রাখে। তিনটা কলাম তিনটা টেস্ট: retrieval পেয়েছে, প্রম্পটে ছিল, উত্তর ব্যবহার করেছে? সারি দেখায় কোনটা ব্যর্থ।",
      },
      changed: [{ kind: "add", text: { en: "Retriever, Prompt, Model", bn: "রিট্রিভার, প্রম্পট, মডেল" } }],
    },
    {
      title: { en: "Contradiction", bn: "পরস্পরবিরোধ" },
      body: {
        en: "Two chunks disagree and the retriever returns both. Retrieval is yes, context is yes, and the model picks the wrong one. The pipeline worked, so the fix is in the data or the prompt.",
        bn: "দুটো chunk একমত নয় আর retriever দুটোই ফেরত দেয়। retrieval হ্যাঁ, প্রম্পট হ্যাঁ, কিন্তু model ভুলটা বেছে নেয়। সমাধান data বা prompt-এ।",
      },
      changed: [{ kind: "add", text: { en: "Two chunks, wrong one used", bn: "দুই chunk, ভুলটা ব্যবহার" } }],
    },
    {
      title: { en: "Near-duplicates", bn: "প্রায়-একই নথি" },
      body: {
        en: "The same page sits in two chunks. Retrieval is yes, context is yes, and the answer is fine. Only the context is redundant, so it looks short.",
        bn: "একই পেজ দুটো chunk-এ আছে। retrieval হ্যাঁ, প্রম্পট হ্যাঁ, উত্তরও ঠিক। শুধু context বাড়তি, তাই ছোট দেখায়।",
      },
      changed: [{ kind: "change", text: { en: "Answer fine, context redundant", bn: "উত্তর ঠিক, context বাড়তি" } }],
    },
    {
      title: { en: "Multi-hop", bn: "মাল্টি-হপ প্রশ্ন" },
      body: {
        en: "The answer needs three documents and the retriever returns one. Retrieval is partly, context is partly, and the model could not combine them.",
        bn: "উত্তরের জন্য তিনটা নথি লাগে, retriever ফেরত দেয় একটা। retrieval আংশিক, প্রম্পট আংশিক, model জোড়া লাগাতে পারেনি।",
      },
      changed: [{ kind: "change", text: { en: "Found 1 of 3 chunks", bn: "3টার মধ্যে 1টা chunk" } }],
    },
    {
      title: { en: "Stale content", bn: "পুরোনো কনটেন্ট" },
      body: {
        en: "The policy changed and the index still has last year's. Retrieval is yes, context is yes, and the answer is confidently outdated. A version check on the chunk id catches it.",
        bn: "policy বদলেছে, কিন্তু index-এ গত বছরেরটাই আছে। retrieval হ্যাঁ, প্রম্পট হ্যাঁ, উত্তর আত্মবিশ্বাসে পুরোনো। chunk id-র version যাচাই এটা ধরে।",
      },
      changed: [{ kind: "change", text: { en: "Old chunk, outdated answer", bn: "পুরোনো chunk, পুরোনো উত্তর" } }],
    },
    {
      title: { en: "Cross-language", bn: "ভাষা আলাদা" },
      body: {
        en: "The question is in Bengali and the documents are in English. Retrieval is no, context is no, and the model answers from memory. Run the pipeline in both languages to see it.",
        bn: "প্রশ্ন বাংলায়, নথি ইংরেজিতে। retrieval না, প্রম্পট না, model নিজের memory থেকে উত্তর দেয়। দুই ভাষায় pipeline চালালে ধরা পড়ে।",
      },
      changed: [{ kind: "change", text: { en: "Nothing retrieved at all", bn: "কিছুই ফেরত আসেনি" } }],
    },
    {
      title: { en: "Context dilution", bn: "context পাতলা হওয়া" },
      body: {
        en: "The right chunk is retrieved and in the prompt, buried in the middle. Models attend to the start and the end. Slide the chunks (example numbers: over 6 is ignored, 4 or fewer is safe).",
        bn: "সঠিক chunk ফেরত এসেছে আর প্রম্পটে আছে, মাঝখানে চাপা। model শুরু আর শেষে নজর দেয়। স্লাইডার টানুন (উদাহরণ সংখ্যা: 6-এর বেশি উপেক্ষিত, 4 বা কম নিরাপদ)।",
      },
      changed: [{ kind: "add", text: { en: "Slider: chunks in prompt", bn: "স্লাইডার: প্রম্পটে chunk" } }, { kind: "change", text: { en: "Best chunk ignored", bn: "সেরা chunk উপেক্ষিত" } }],
    },
    {
      title: { en: "Fewer, best first", bn: "কম chunk, সেরা আগে" },
      body: {
        en: "The fix is usually fewer chunks, or the best one at the beginning or the end. The best chunk now sits first, so the answer uses it. Test faithfulness to that chunk.",
        bn: "সমাধান সাধারণত chunk কমানো, বা সেরাটা শুরুতে বা শেষে রাখা। সেরা chunk এখন প্রথমে, তাই উত্তর সেটা ব্যবহার করে। ওই chunk-এর faithfulness টেস্ট করুন।",
      },
      changed: [{ kind: "change", text: { en: "Best chunk first, used", bn: "সেরা chunk প্রথমে, ব্যবহৃত" } }],
    },
  ],
  learn: [
    { text: { en: "Three columns are three different tests", bn: "তিনটা কলাম তিনটা আলাদা টেস্ট" }, step: 0 },
    { text: { en: "A contradiction passes retrieval and still fails", bn: "বিরোধ retrieval পার হয়েও ব্যর্থ হয়" }, step: 1 },
    { text: { en: "Cross-language fails at retrieval itself", bn: "ভাষার ব্যর্থতা retrieval-এই ঘটে" }, step: 5 },
    { text: { en: "Dilution is a generation bug, not a retrieval bug", bn: "dilution retrieval নয়, generation-এর বাগ" }, step: 6 },
    { text: { en: "Fewer chunks or best first fixes it", bn: "chunk কমালে বা সেরা আগে রাখলে ঠিক হয়" }, step: 7 },
  ],
  recap: {
    en: "Ask three questions in order: retrieved, in context, used. The first column that breaks names the failure. Dilution breaks only the last one. The chunk numbers are examples.",
    bn: "তিনটা প্রশ্ন ক্রমে করুন: ফেরত এসেছে, প্রম্পটে আছে, ব্যবহার হয়েছে। যে কলাম প্রথম ভাঙে সেটাই ব্যর্থতার নাম। dilution শুধু শেষটা ভাঙে। chunk-এর সংখ্যা উদাহরণ।",
  },
};
