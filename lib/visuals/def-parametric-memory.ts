import type { VisualDef } from "./defs.ts";

/** The text of the parametric-memory visual. Dates and API names are example numbers. */
export const DEF: VisualDef = {
  id: "parametric-memory",
  title: { en: "Facts frozen in the weights", bn: "weights-এ জমে থাকা তথ্য" },
  promise: {
    en: "See a model give a confident but outdated answer after a library changes, then give it docs.",
    bn: "লাইব্রেরি বদলের পর মডেল আত্মবিশ্বাসের সাথে পুরোনো উত্তর দেয়, তা দেখুন। তারপর তাকে docs দিন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Training fills the weights", bn: "ট্রেনিং weights ভরে" },
      body: {
        en: "The model gets its facts in pre-training and keeps them in its weights. That is parametric memory. It looks nothing up to use it.",
        bn: "মডেল pre-training-এ তথ্য শেখে আর weights-এ রাখে। এটাই parametric memory। ব্যবহার করতে সে কিছু খোঁজে না।",
      },
      changed: [{ kind: "add", text: { en: "Training data into the weights", bn: "ট্রেনিং ডেটা weights-এ" } }],
    },
    {
      title: { en: "The cutoff closes the book", bn: "কাটঅফে বই বন্ধ" },
      body: {
        en: "Training ends at the knowledge cutoff. After that the weights are fixed. The agent does not write to parametric memory while it works. Dates here are example numbers.",
        bn: "নলেজ কাটঅফে ট্রেনিং শেষ। এরপর weights স্থির। agent কাজ করার সময় parametric memory-তে লেখে না। তারিখগুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Cutoff: 2025-03-01 (example)", bn: "কাটঅফ: 2025-03-01 (উদাহরণ)" } }, { kind: "change", text: { en: "Weights are frozen", bn: "weights জমে গেছে" } }],
    },
    {
      title: { en: "The library ships a release", bn: "লাইব্রেরির নতুন রিলিজ" },
      body: {
        en: "A new release of the test library comes out after the cutoff. The model never saw it in training, so the weights still hold the old API. Example numbers.",
        bn: "কাটঅফের পরে test library-র নতুন release আসে। ট্রেনিংয়ে মডেল এটা দেখেনি, তাই weights-এ এখনও পুরোনো API। উদাহরণ সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Release after the cutoff", bn: "কাটঅফের পরের রিলিজ" } }, { kind: "add", text: { en: "638 days since cutoff", bn: "কাটঅফের পর 638 দিন" } }],
    },
    {
      title: { en: "Tester asks, no docs", bn: "টেস্টার docs ছাড়া জিজ্ঞেস করে" },
      body: {
        en: "The tester asks a coding assistant to write a test with the library. The tester gives no docs and no file. The assistant has only its weights.",
        bn: "টেস্টার coding assistant-কে library দিয়ে test লিখতে বলে। docs বা file দেয় না। assistant-এর কাছে শুধু তার weights আছে।",
      },
      changed: [{ kind: "add", text: { en: "Question to the model", bn: "মডেলকে প্রশ্ন" } }],
    },
    {
      title: { en: "Old API comes back", bn: "পুরোনো API ফেরত আসে" },
      body: {
        en: "The model writes code with an option that the new release removed. The weights still hold the old API. Use the docs switch to compare.",
        bn: "মডেল এমন option দিয়ে code লেখে, যা নতুন release বাদ দিয়েছে। weights-এ এখনও পুরোনো API। docs সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Answer: old API", bn: "উত্তর: পুরোনো API" } }, { kind: "change", text: { en: "Source: the weights", bn: "উৎস: weights" } }],
    },
    {
      title: { en: "Confident, not checkable", bn: "আত্মবিশ্বাসী, যাচাই অসম্ভব" },
      body: {
        en: "The answer sounds sure but it is out of date. The model cannot show where it came from. An answer from the weights has no source you can check.",
        bn: "উত্তরটা নিশ্চিত শোনায়, কিন্তু পুরোনো। মডেল দেখাতে পারে না উত্তর কোথা থেকে এল। weights-এর উত্তরের যাচাইযোগ্য উৎস নেই।",
      },
      changed: [{ kind: "add", text: { en: "No source to check", bn: "যাচাইয়ের উৎস নেই" } }],
    },
    {
      title: { en: "Add docs: fixed", bn: "docs দিন: ঠিক হল" },
      body: {
        en: "Give the assistant the current docs. Switch docs on. The answer now comes from text in working memory, and the tester can check that text. The weights did not change.",
        bn: "assistant-কে বর্তমান docs দিন। docs সুইচ চালু করুন। উত্তর এখন working memory-র text থেকে আসে, আর টেস্টার তা যাচাই করতে পারে। weights বদলায়নি।",
      },
      changed: [{ kind: "add", text: { en: "Docs in the prompt", bn: "prompt-এ docs" } }, { kind: "change", text: { en: "Answer: new API, checkable", bn: "উত্তর: নতুন API, যাচাইযোগ্য" } }],
    },
  ],
  learn: [
    { text: { en: "Where parametric memory comes from", bn: "parametric memory কোথা থেকে আসে" }, step: 0 },
    { text: { en: "Why the weights are frozen after the cutoff", bn: "কাটঅফের পর weights কেন স্থির" }, step: 1 },
    { text: { en: "Why a confident answer can be old", bn: "আত্মবিশ্বাসী উত্তরও কেন পুরোনো হতে পারে" }, step: 4 },
    { text: { en: "Why you cannot check an answer from the weights", bn: "weights-এর উত্তর কেন যাচাই করা যায় না" }, step: 5 },
    { text: { en: "How docs in the prompt fix the answer", bn: "prompt-এ docs দিলে উত্তর কীভাবে ঠিক হয়" }, step: 6 },
  ],
  recap: {
    en: "Same model, same question. With no docs the answer comes from frozen weights and is old. With docs it comes from text you can check. Dates and API names are examples.",
    bn: "একই মডেল, একই প্রশ্ন। docs না দিলে উত্তর জমে থাকা weights থেকে আসে, তাই পুরোনো। docs দিলে তা যাচাইযোগ্য text থেকে আসে। তারিখ ও API নাম উদাহরণ।",
  },
};
