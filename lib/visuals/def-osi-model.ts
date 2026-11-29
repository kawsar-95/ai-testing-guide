import type { VisualDef } from "./defs.ts";

/** The text of the OSI model visual. */
export const DEF: VisualDef = {
  id: "osi-model",
  title: { en: "The seven layers of the OSI model", bn: "OSI মডেলের সাতটি লেয়ার" },
  promise: {
    en: "Walk down the seven layers, meet the peers, switch to the four-layer Internet model, then find the layer that fails.",
    bn: "সাতটি লেয়ার বেয়ে নামুন, পিয়ার চিনুন, চার লেয়ারের Internet মডেলে যান, তারপর যে লেয়ার ব্যর্থ হয় তা খুঁজুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Seven layers", bn: "সাতটি লেয়ার" },
      body: {
        en: "The OSI model is a stack of seven layers, numbered from 7 at the top to 1 at the bottom. Each layer has its own purpose. It is a map of ideas, not a recipe.",
        bn: "OSI মডেল সাতটি লেয়ারের একটা স্ট্যাক। উপরে 7 থেকে নিচে 1 পর্যন্ত নম্বর দেওয়া। প্রতিটি লেয়ারের নিজের কাজ আছে। এটা ধারণার ম্যাপ, রেসিপি নয়।",
      },
      changed: [{ kind: "add", text: { en: "A stack of 7 layers", bn: "7টি লেয়ারের স্ট্যাক" } }],
    },
    {
      title: { en: "The top: 7, 6, 5", bn: "উপরের লেয়ার: 7, 6, 5" },
      body: {
        en: "Application is what the user program asks for. Presentation is how the data is written down. Session is how the conversation is managed.",
        bn: "অ্যাপ্লিকেশন হলো ইউজারের প্রোগ্রাম কী চায়। প্রেজেন্টেশন হলো ডেটা কীভাবে লেখা হয়। সেশন হলো কথোপকথন কীভাবে পরিচালিত হয়।",
      },
      changed: [{ kind: "add", text: { en: "Application, Presentation, Session", bn: "অ্যাপ্লিকেশন, প্রেজেন্টেশন, সেশন" } }],
    },
    {
      title: { en: "Transport: delivery", bn: "ট্রান্সপোর্ট: ডেলিভারি" },
      body: {
        en: "Layer 4, Transport, is delivery between the two programs. It moves the data and hides the work of making transfer reliable. TCP and UDP work here.",
        bn: "4 নম্বর লেয়ার ট্রান্সপোর্ট দুটি প্রোগ্রামের মধ্যে ডেলিভারি দেয়। সে ডেটা সরায় এবং ট্রান্সফার নির্ভরযোগ্য করার কাজ লুকিয়ে রাখে। TCP ও UDP এখানে কাজ করে।",
      },
      changed: [{ kind: "add", text: { en: "Transport (4): TCP and UDP", bn: "ট্রান্সপোর্ট (4): TCP ও UDP" } }],
    },
    {
      title: { en: "Network and below", bn: "নেটওয়ার্ক ও নিচে" },
      body: {
        en: "Network finds the path between networks. Data Link is one hop between directly connected systems. Physical is the signal on the cable or air.",
        bn: "নেটওয়ার্ক নেটওয়ার্কগুলোর মধ্যে পথ খোঁজে। ডেটা লিংক সরাসরি যুক্ত সিস্টেমের মধ্যে এক হপ। ফিজিক্যাল হলো ক্যাবল বা বাতাসে সিগন্যাল।",
      },
      changed: [{ kind: "add", text: { en: "Network, Data Link, Physical", bn: "নেটওয়ার্ক, ডেটা লিংক, ফিজিক্যাল" } }, { kind: "add", text: { en: "The signal on the wire", bn: "তারের ওপর সিগন্যাল" } }],
    },
    {
      title: { en: "Peers on both sides", bn: "দুই পাশের পিয়ার" },
      body: {
        en: "Each computer has its own stack. The same layer on two computers is a pair of peers. The Transport layer here is the peer of the Transport layer there.",
        bn: "প্রতিটি কম্পিউটারের নিজের স্ট্যাক আছে। দুটি কম্পিউটারের একই লেয়ার একজোড়া পিয়ার। এখানকার ট্রান্সপোর্ট লেয়ার ওখানকার ট্রান্সপোর্ট লেয়ারের পিয়ার।",
      },
      changed: [{ kind: "add", text: { en: "A second stack", bn: "দ্বিতীয় স্ট্যাক" } }, { kind: "add", text: { en: "Peer pairs, layer by layer", bn: "লেয়ার ধরে পিয়ার জোড়া" } }],
    },
    {
      title: { en: "The Internet model", bn: "Internet মডেল" },
      body: {
        en: "The Internet uses four layers: Application, Transport, Internet, Link. Its Application joins the top two OSI layers. The other matches are this tutorial's own simplification. Use the switch.",
        bn: "Internet চারটি লেয়ার ব্যবহার করে: Application, Transport, Internet, Link। এর Application OSI-এর উপরের দুটি লেয়ার জোড়া দেয়। বাকি মিলগুলো টিউটোরিয়ালের সরলীকরণ। সুইচ দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "Four Internet-model groups", bn: "Internet মডেলের চারটি দল" } }, { kind: "change", text: { en: "Switch: 7 layers or 4", bn: "সুইচ: 7 লেয়ার বা 4" } }],
    },
    {
      title: { en: "Find the failing layer", bn: "ব্যর্থ লেয়ার খুঁজুন" },
      body: {
        en: "A tester goes from the bottom up and stops at the first layer that fails. Here Transport fails (an example), so the bug report says: fails at Transport. The upper layers need no check.",
        bn: "টেস্টার নিচ থেকে উপরে যায় এবং প্রথম যে লেয়ার ব্যর্থ হয় সেখানে থামে। এখানে ট্রান্সপোর্ট ব্যর্থ (উদাহরণ), তাই বাগ রিপোর্টে লেখা হয়: ট্রান্সপোর্টে ব্যর্থ। উপরের লেয়ার দেখতে হয় না।",
      },
      changed: [{ kind: "add", text: { en: "Checks pass below Transport", bn: "ট্রান্সপোর্টের নিচে পরীক্ষা পাস" } }, { kind: "change", text: { en: "Stop: fails at Transport", bn: "থামুন: ট্রান্সপোর্টে ব্যর্থ" } }],
    },
  ],
  learn: [
    { text: { en: "The seven OSI layers and their jobs", bn: "সাতটি OSI লেয়ার ও তাদের কাজ" }, step: 3 },
    { text: { en: "What a pair of peers is", bn: "একজোড়া পিয়ার কী" }, step: 4 },
    { text: { en: "How OSI maps to the four Internet layers", bn: "OSI কীভাবে চার Internet লেয়ারে মেলে" }, step: 5 },
    { text: { en: "How layers help find a bug", bn: "লেয়ার কীভাবে বাগ খুঁজতে সাহায্য করে" }, step: 6 },
  ],
  recap: {
    en: "Seven layers, from 7 to 1. The same layer on two computers is a pair of peers. The Internet model has four layers. A tester stops at the first layer that fails.",
    bn: "সাতটি লেয়ার, 7 থেকে 1। দুই কম্পিউটারের একই লেয়ার একজোড়া পিয়ার। Internet মডেলে চারটি লেয়ার। টেস্টার প্রথম ব্যর্থ লেয়ারে থামে।",
  },
};
