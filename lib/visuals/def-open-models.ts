import type { VisualDef } from "./defs.ts";

/** The text of the Open Models visual. The 20 requests are example numbers. */
export const DEF: VisualDef = {
  id: "open-models",
  title: { en: "Local model or secretly cloud?", bn: "লোকাল মডেল, নাকি গোপনে ক্লাউড?" },
  promise: {
    en: "Send a test request to a local model and see exactly when the data leaves your machine.",
    bn: "একটা লোকাল মডেলে টেস্ট অনুরোধ পাঠান আর দেখুন ঠিক কখন ডেটা আপনার মেশিনের বাইরে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Call localhost:11434", bn: "localhost:11434 কল করুন" },
      body: {
        en: "A test script sends a chat request to the local Ollama API at http://localhost:11434/api. Ollama runs on your own machine, so the request stays inside the dashed box.",
        bn: "একটা টেস্ট স্ক্রিপ্ট http://localhost:11434/api-তে লোকাল Ollama API-কে একটা চ্যাট অনুরোধ পাঠায়। Ollama আপনার নিজের মেশিনে চলে, তাই অনুরোধ ড্যাশ-করা বাক্সের ভেতরেই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Request to localhost:11434", bn: "localhost:11434-এ অনুরোধ" } }],
    },
    {
      title: { en: "Ollama loads weights", bn: "Ollama weight লোড করে" },
      body: {
        en: "Ollama is the runtime. It loads the model weights, the parameters you downloaded with ollama pull, from your disk and runs the model.",
        bn: "Ollama হলো runtime। সে ডিস্ক থেকে মডেলের weight, মানে ollama pull দিয়ে নামানো প্যারামিটার, লোড করে আর মডেল চালায়।",
      },
      changed: [{ kind: "add", text: { en: "Weights on disk do the work", bn: "ডিস্কের weight কাজ করছে" } }],
    },
    {
      title: { en: "Answer comes back", bn: "উত্তর ফিরে আসে" },
      body: {
        en: "Ollama answers the script. Local requests need no API key. Nothing was sent to a vendor's server.",
        bn: "Ollama স্ক্রিপ্টকে উত্তর দেয়। লোকাল অনুরোধে কোনো API key লাগে না। কোনো ভেন্ডরের সার্ভারে কিছু পাঠানো হয়নি।",
      },
      changed: [{ kind: "add", text: { en: "Answer, no API key", bn: "উত্তর, API key ছাড়া" } }],
    },
    {
      title: { en: "Fake records stay in-house", bn: "নকল রেকর্ড ভেতরেই থাকে" },
      body: {
        en: "The page's example asks for 3 fake customer names. The local model writes them, and the real rows never leave the machine. That is the reason to run a model locally.",
        bn: "পেজের উদাহরণে ৩টা নকল কাস্টমারের নাম চাওয়া হয়। লোকাল মডেল সেগুলো লেখে, আর আসল রো কখনো মেশিনের বাইরে যায় না। এ জন্যই লোকালে মডেল চালানো হয়।",
      },
      changed: [{ kind: "add", text: { en: "3 fake names, made in-house", bn: "ভেতরে বানানো ৩টা নকল নাম" } }],
    },
    {
      title: { en: "Check the model card", bn: "model card দেখুন" },
      body: {
        en: "Each model has a model card with its license. Open does not mean no rules: Llama needs a notice, and Gemma has use limits. Read the card and write down the duties.",
        bn: "প্রতিটা মডেলের model card-এ লাইসেন্স থাকে। open মানে নিয়ম নেই নয়: Llama-তে নোটিশ লাগে, Gemma-তে ব্যবহারের সীমা আছে। card পড়ুন আর দায়িত্বগুলো লিখে রাখুন।",
      },
      changed: [{ kind: "add", text: { en: "Model card: license duties", bn: "model card: লাইসেন্সের দায়িত্ব" } }],
    },
    {
      title: { en: "Sign in to Ollama", bn: "Ollama-তে সাইন ইন" },
      body: {
        en: "After you sign in to Ollama, the local server can also send requests to cloud models. Use the switch: with the cloud sign-in on, a new link to the cloud opens. Without it, that link stays shut.",
        bn: "Ollama-তে সাইন ইন করার পর লোকাল সার্ভার ক্লাউড মডেলেও অনুরোধ পাঠাতে পারে। সুইচ দিয়ে দেখুন: ক্লাউড সাইন ইন চালু থাকলে ক্লাউডের একটা নতুন লিংক খোলে। না থাকলে লিংক বন্ধই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Link from Ollama to the cloud", bn: "Ollama থেকে ক্লাউডের লিংক" } }, { kind: "change", text: { en: "Cloud on: link open", bn: "ক্লাউড চালু: লিংক খোলা" } }],
    },
    {
      title: { en: "Data leaves the box", bn: "ডেটা বাক্সের বাইরে যায়" },
      body: {
        en: "Same URL, same script. With the cloud sign-in, the requests cross the border of your machine. We use 20 requests as an example (example numbers). With weights on disk, 0 leave.",
        bn: "একই URL, একই স্ক্রিপ্ট। ক্লাউড সাইন ইনে অনুরোধগুলো আপনার মেশিনের সীমা পার হয়। উদাহরণ হিসেবে ২০টা অনুরোধ ধরেছি (example numbers)। ডিস্কে weight থাকলে ০টা বাইরে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Cloud: 20 requests leave (example)", bn: "ক্লাউড: ২০টা অনুরোধ বাইরে (উদাহরণ)" } }, { kind: "change", text: { en: "Local: 0 leave", bn: "লোকাল: ০টা বাইরে" } }],
    },
  ],
  learn: [
    { text: { en: "What the local API URL is, and that it needs no API key", bn: "লোকাল API URL কী, আর তাতে API key লাগে না" }, step: 2 },
    { text: { en: "Why a local model keeps data in-house", bn: "লোকাল মডেল কেন ডেটা ভেতরে রাখে" }, step: 3 },
    { text: { en: "Why open weights still have license rules", bn: "open weight-এও কেন লাইসেন্সের নিয়ম থাকে" }, step: 4 },
    { text: { en: "How a cloud sign-in makes a local model not local", bn: "ক্লাউড সাইন ইন কীভাবে লোকাল মডেলকে আর লোকাল রাখে না" }, step: 6 },
  ],
  recap: {
    en: "With weights on your disk, 0 requests leave the machine. After a cloud sign-in the same script sends its data out. The 20 requests are an example number.",
    bn: "weight ডিস্কে থাকলে ০টা অনুরোধ মেশিনের বাইরে যায়। ক্লাউড সাইন ইনের পর একই স্ক্রিপ্ট ডেটা বাইরে পাঠায়। ২০টা অনুরোধ একটা উদাহরণ সংখ্যা।",
  },
};
