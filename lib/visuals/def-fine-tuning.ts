import type { VisualDef } from "./defs.ts";

/** The text of the fine-tuning visual. Row counts and scores are example numbers, not measured. */
export const DEF: VisualDef = {
  id: "fine-tuning",
  title: { en: "A fine-tune is a new build", bn: "fine-tune হলো একটা নতুন বিল্ড" },
  promise: {
    en: "Split the data, train an adapter, and watch the tuned model win the new task while losing a general skill.",
    bn: "ডেটা ভাগ করুন, একটা adapter ট্রেইন করুন, আর দেখুন টিউন করা মডেল নতুন কাজে জেতে কিন্তু একটা সাধারণ দক্ষতা হারায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Labeled examples", bn: "লেবেল করা উদাহরণ" },
      body: {
        en: "Fine-tuning trains a model a little more on your own labeled examples. Each row is an input and the output you want. Here: 1000 rows (example numbers).",
        bn: "Fine-tuning আপনার নিজের লেবেল করা উদাহরণে মডেলকে আরও একটু ট্রেইন করে। প্রতিটা রো একটা ইনপুট আর কাঙ্ক্ষিত আউটপুট। এখানে ১০০০টা রো (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "1000 labeled rows (example)", bn: "1000টা লেবেল করা রো (নমুনা)" } }],
    },
    {
      title: { en: "Split before training", bn: "ট্রেইনিংয়ের আগে ভাগ" },
      body: {
        en: "Split the data before training. test_size sets the held-out part. Here 0.2 gives 800 train rows and 200 test rows (example numbers). The test rows never go into training.",
        bn: "ট্রেইনিংয়ের আগে ডেটা ভাগ করুন। test_size আলাদা রাখা অংশের আকার ঠিক করে। এখানে 0.2 মানে 800 train রো, 200 test রো (নমুনা)। test রো ট্রেইনিংয়ে যায় না।",
      },
      changed: [
        { kind: "add", text: { en: "Train 800, held-out 200", bn: "ট্রেইন 800, হেল্ড-আউট 200" } },
        { kind: "add", text: { en: "Test set kept apart", bn: "test set আলাদা রাখা" } },
      ],
    },
    {
      title: { en: "Train a LoRA adapter", bn: "LoRA adapter ট্রেইন করুন" },
      body: {
        en: "SFT with LoRA freezes the base weights and trains small matrices: the adapter. In the LoRA paper (GPT-3 175B) it needed 10,000 times fewer parameters. Move the epochs slider.",
        bn: "LoRA সহ SFT বেস weight জমিয়ে রেখে ছোট ম্যাট্রিক্স ট্রেইন করে: এটাই adapter। LoRA পেপারে (GPT-3 175B) প্যারামিটার লেগেছে ১০,০০০ গুণ কম। এপক স্লাইডার নাড়ান।",
      },
      changed: [
        { kind: "add", text: { en: "Adapter on a frozen base", bn: "জমানো বেসের ওপর adapter" } },
        { kind: "add", text: { en: "10,000× fewer parameters", bn: "10,000× কম প্যারামিটার" } },
      ],
    },
    {
      title: { en: "Score the base model", bn: "বেস মডেলের স্কোর" },
      body: {
        en: "Run the eval on the test set with the base model and your best prompt. This is the number to beat. Example numbers: 62% on the new task, 90% on general tasks.",
        bn: "test set-এ বেস মডেল আর আপনার সেরা প্রম্পট দিয়ে eval চালান। এই সংখ্যাটাকেই হারাতে হবে। নমুনা সংখ্যা: নতুন কাজে 62%, সাধারণ কাজে 90%।",
      },
      changed: [{ kind: "add", text: { en: "Base: 62% new, 90% general", bn: "বেস: নতুন 62%, সাধারণ 90%" } }],
    },
    {
      title: { en: "Score the tuned model", bn: "টিউন করা মডেলের স্কোর" },
      body: {
        en: "Run the same eval on the tuned model. Ship it only if it wins on your cases. In this example the new-task score rises with each epoch.",
        bn: "টিউন করা মডেলে একই eval চালান। আপনার কেসে জিতলে তবেই শিপ করুন। এই নমুনায় প্রতিটা এপকে নতুন কাজের স্কোর বাড়ে।",
      },
      changed: [{ kind: "change", text: { en: "New task: base → tuned", bn: "নতুন কাজ: বেস → টিউন" } }],
    },
    {
      title: { en: "Run general regression", bn: "সাধারণ রিগ্রেশন চালান" },
      body: {
        en: "Training on one task can damage other skills: catastrophic forgetting. Run a small set of general tasks on every version. In this example the general score falls as epochs rise.",
        bn: "একটা কাজে ট্রেইন করলে অন্য দক্ষতা নষ্ট হতে পারে: catastrophic forgetting। প্রতিটা ভার্সনে সাধারণ কাজের ছোট সেট চালান। এই নমুনায় এপক বাড়লে সাধারণ স্কোর কমে।",
      },
      changed: [{ kind: "change", text: { en: "General score falls", bn: "সাধারণ স্কোর কমে" } }],
    },
    {
      title: { en: "Break it: train rows", bn: "ভেঙে দেখুন: train রো" },
      body: {
        en: "Score the model on the training rows and the number looks perfect, because it has seen the answers (example: 100%). Always score on the held-out set.",
        bn: "ট্রেইনিংয়ের রো দিয়ে মডেল মাপলে সংখ্যা নিখুঁত দেখায়, কারণ মডেল উত্তরগুলো আগেই দেখেছে (নমুনা: 100%)। সবসময় আলাদা রাখা set-এ মাপুন।",
      },
      changed: [
        { kind: "change", text: { en: "Test rows swapped for train rows", bn: "test রো বদলে train রো" } },
        { kind: "add", text: { en: "Train-row score 100% (wrong)", bn: "train-রো স্কোর 100% (ভুল)" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why you split before training", bn: "কেন ট্রেইনিংয়ের আগে ভাগ করবেন" }, step: 1 },
    { text: { en: "What a LoRA adapter trains", bn: "LoRA adapter কী ট্রেইন করে" }, step: 2 },
    { text: { en: "Base against tuned on the same eval", bn: "একই eval-এ বেস বনাম টিউন করা মডেল" }, step: 4 },
    { text: { en: "Catastrophic forgetting", bn: "catastrophic forgetting কী" }, step: 5 },
    { text: { en: "Why train-row scores mislead", bn: "train-রো স্কোর কেন ভুল পথ দেখায়" }, step: 6 },
  ],
  recap: {
    en: "A fine-tune is a new build. Split first, compare it with the base model on held-out rows, run the general set, and never score on train rows. Scores here are example numbers.",
    bn: "fine-tune হলো একটা নতুন বিল্ড। আগে ভাগ করুন, আলাদা রাখা রো-তে বেস মডেলের সাথে তুলনা করুন, সাধারণ সেট চালান, আর train রো দিয়ে কখনো মাপবেন না। স্কোরগুলো নমুনা সংখ্যা।",
  },
};
