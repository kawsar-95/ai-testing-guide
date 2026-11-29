import type { VisualDef } from "./defs.ts";

/** The text of the image generation visual. */
export const DEF: VisualDef = {
  id: "image-generation",
  title: { en: "A generated image and its marks", bn: "একটা বানানো ছবি আর তার চিহ্ন" },
  promise: {
    en: "Follow a prompt through two safety filters and the model, then see which mark a resize and re-save removes.",
    bn: "একটা প্রম্পট দুটো safety ফিল্টার আর মডেলের ভেতর দিয়ে অনুসরণ করুন, তারপর দেখুন সাইজ বদল ও আবার সেভ কোন চিহ্ন সরিয়ে দেয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Prompt goes in", bn: "প্রম্পট ঢোকে" },
      body: {
        en: "You write a prompt, a text description of the picture. It goes first to a safety filter, before the image model sees it.",
        bn: "আপনি একটা প্রম্পট লেখেন, মানে ছবির লেখা বর্ণনা। ইমেজ মডেল দেখার আগে সেটা প্রথমে একটা safety ফিল্টারে যায়।",
      },
      changed: [{ kind: "add", text: { en: "A prompt, written as text", bn: "লেখা আকারে একটা প্রম্পট" } }],
    },
    {
      title: { en: "Prompt filter checks", bn: "প্রম্পট ফিল্টার দেখে" },
      body: {
        en: "The OpenAI API filters all prompts by its content policy. The moderation parameter is auto by default, or low.",
        bn: "OpenAI API তার content policy অনুযায়ী সব প্রম্পট ফিল্টার করে। moderation প্যারামিটার ডিফল্টে auto, অথবা low।",
      },
      changed: [{ kind: "add", text: { en: "Safety filter on the prompt", bn: "প্রম্পটে safety ফিল্টার" } }],
    },
    {
      title: { en: "Model builds the image", bn: "মডেল ছবি বানায়" },
      body: {
        en: "The image model makes the picture. A complex prompt can take up to 2 minutes, so set long timeouts in tests.",
        bn: "ইমেজ মডেল ছবিটা বানায়। একটা জটিল প্রম্পটে ২ মিনিট পর্যন্ত লাগতে পারে, তাই টেস্টে লম্বা timeout দিন।",
      },
      changed: [{ kind: "add", text: { en: "Image model, up to 2 min", bn: "ইমেজ মডেল, 2 min পর্যন্ত" } }],
    },
    {
      title: { en: "Output filter checks", bn: "আউটপুট ফিল্টার দেখে" },
      body: {
        en: "The API also filters all generated images by its content policy. A second safety filter checks the image before you get the file.",
        bn: "API তার content policy অনুযায়ী সব বানানো ছবিও ফিল্টার করে। ফাইল পাওয়ার আগে দ্বিতীয় একটা safety ফিল্টার ছবিটা দেখে।",
      },
      changed: [{ kind: "add", text: { en: "Safety filter on the image", bn: "ছবিতে safety ফিল্টার" } }],
    },
    {
      title: { en: "Marks are added", bn: "চিহ্ন যোগ হয়" },
      body: {
        en: "The file can carry two marks. A watermark is hidden in the pixels. Content Credentials are signed C2PA data about where the file came from.",
        bn: "ফাইলে দুটো চিহ্ন থাকতে পারে। watermark পিক্সেলের ভেতরে লুকানো। Content Credentials হলো ফাইলের উৎস নিয়ে সাইন করা C2PA ডেটা।",
      },
      changed: [{ kind: "add", text: { en: "Watermark, in the pixels", bn: "watermark, পিক্সেলের ভেতরে" } }, { kind: "add", text: { en: "Content Credentials, signed", bn: "Content Credentials, সাইন করা" } }],
    },
    {
      title: { en: "Tester reads credentials", bn: "টেস্টার credentials পড়েন" },
      body: {
        en: "The tester reads the Content Credentials with c2patool, a command-line tool for C2PA manifests. On the fresh file they are there.",
        bn: "টেস্টার C2PA manifest-এর command-line টুল c2patool দিয়ে Content Credentials পড়েন। নতুন ফাইলে সেগুলো আছে।",
      },
      changed: [{ kind: "add", text: { en: "c2patool reads the manifest", bn: "c2patool manifest পড়ে" } }],
    },
    {
      title: { en: "Resize and re-save", bn: "সাইজ বদল ও আবার সেভ" },
      body: {
        en: "Credentials can be removed from a file. In this example, a resize and re-save removes them. A missing credential does not prove a real photo. Use the switch.",
        bn: "একটা ফাইল থেকে credentials সরানো যায়। এই উদাহরণে সাইজ বদল ও আবার সেভ সেগুলো সরিয়ে দেয়। credential না থাকা আসল ছবির প্রমাণ নয়। সুইচ ব্যবহার করুন।",
      },
      changed: [{ kind: "change", text: { en: "Content Credentials: gone (example)", bn: "Content Credentials: নেই (উদাহরণ)" } }],
    },
    {
      title: { en: "Blocked prompt, error", bn: "ব্লক হওয়া প্রম্পট, এরর" },
      body: {
        en: "A prompt that the filter blocks returns an error with the code moderation_blocked. Test that the user sees a clear message, not a crash.",
        bn: "ফিল্টার যে প্রম্পট ব্লক করে, সে moderation_blocked কোড সহ একটা এরর ফেরত দেয়। টেস্ট করুন ইউজার পরিষ্কার মেসেজ পায়, ক্র্যাশ নয়।",
      },
      changed: [{ kind: "add", text: { en: "Error: moderation_blocked", bn: "এরর: moderation_blocked" } }],
    },
  ],
  learn: [
    { text: { en: "Why tests need long timeouts", bn: "টেস্টে কেন লম্বা timeout লাগে" }, step: 2 },
    { text: { en: "Where the two safety filters sit", bn: "দুটো safety ফিল্টার কোথায় বসে" }, step: 3 },
    { text: { en: "Two marks: watermark and Content Credentials", bn: "দুটো চিহ্ন: watermark আর Content Credentials" }, step: 4 },
    { text: { en: "Why a missing credential proves nothing", bn: "credential না থাকা কেন কিছু প্রমাণ করে না" }, step: 6 },
    { text: { en: "What a blocked prompt returns", bn: "ব্লক হওয়া প্রম্পট কী ফেরত দেয়" }, step: 7 },
  ],
  recap: {
    en: "A prompt passes a filter, the model and a second filter, then the file gets marks. A resize and re-save can remove Content Credentials, so test the full path. The re-save result here is an example.",
    bn: "প্রম্পট একটা ফিল্টার, মডেল আর দ্বিতীয় ফিল্টার পেরোয়, তারপর ফাইলে চিহ্ন বসে। সাইজ বদল ও আবার সেভ Content Credentials সরাতে পারে, তাই পুরো পথ টেস্ট করুন। এখানকার আবার-সেভের ফল একটা উদাহরণ।",
  },
};
