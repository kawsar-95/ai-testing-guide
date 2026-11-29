import type { VisualDef } from "./defs.ts";

/** The text of the service-discovery visual. */
export const DEF: VisualDef = {
  id: "service-discovery",
  title: { en: "Service discovery: finding a live instance", bn: "সার্ভিস ডিসকভারি: চালু ইনস্ট্যান্স খুঁজে পাওয়া" },
  promise: {
    en: "Instances register, pass health checks and drop out. Slow the check and see more calls hit a dead instance.",
    bn: "ইনস্ট্যান্স রেজিস্টার করে, হেলথ চেকে পাস করে ও বাদ পড়ে। চেক ধীর করুন আর দেখুন মৃত ইনস্ট্যান্সে বেশি কল যায়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Instances register", bn: "ইনস্ট্যান্স রেজিস্টার" },
      body: {
        en: "Each results-api instance registers itself in the registry with its IP address and port. A new check starts as critical, so the instance stays out of the pool.",
        bn: "প্রতিটি results-api ইনস্ট্যান্স তার IP অ্যাড্রেস ও পোর্ট দিয়ে রেজিস্ট্রিতে নিজেকে রেজিস্টার করে। নতুন চেক critical হিসেবে শুরু হয়, তাই ইনস্ট্যান্স পুলের বাইরে থাকে।",
      },
      changed: [{ kind: "add", text: { en: "3 entries, check critical", bn: "3টি এন্ট্রি, চেক critical" } }],
    },
    {
      title: { en: "Health checks pass", bn: "হেলথ চেক পাস করে" },
      body: {
        en: "The registry checks each instance. A passing check puts the instance in the pool. Only verified instances are listed. The interval is an example number.",
        bn: "রেজিস্ট্রি প্রতিটি ইনস্ট্যান্স পরীক্ষা করে। চেক পাস করলে ইনস্ট্যান্স পুলে ঢোকে। শুধু যাচাই করা ইনস্ট্যান্স তালিকায় থাকে। ব্যবধানটি উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Pool: 3 passing", bn: "পুল: 3টি passing" } }],
    },
    {
      title: { en: "Ask by name", bn: "নাম ধরে জিজ্ঞেস" },
      body: {
        en: "The CI job asks the registry for results-api by its name, not by an address. The registry answers with the instances it lists.",
        bn: "CI জব রেজিস্ট্রিকে results-api নামে জিজ্ঞেস করে, অ্যাড্রেস দিয়ে নয়। রেজিস্ট্রি তার তালিকার ইনস্ট্যান্সগুলো জানায়।",
      },
      changed: [{ kind: "add", text: { en: "Lookup by name", bn: "নাম ধরে লুকআপ" } }],
    },
    {
      title: { en: "Call an instance", bn: "ইনস্ট্যান্সকে কল" },
      body: {
        en: "In client-side discovery the caller chooses a healthy instance and calls it directly. Here it picks api 2. The registry is not on the call path.",
        bn: "ক্লায়েন্ট-সাইড ডিসকভারিতে কলার একটি হেলদি ইনস্ট্যান্স বেছে সরাসরি কল করে। এখানে সে api 2 বাছে। রেজিস্ট্রি কলের পথে নেই।",
      },
      changed: [{ kind: "add", text: { en: "Direct call to api 2", bn: "api 2-কে সরাসরি কল" } }],
    },
    {
      title: { en: "An instance crashes", bn: "একটি ইনস্ট্যান্স বন্ধ" },
      body: {
        en: "api 2 stops. The registry does not know yet, so it still lists it. Example numbers: 6 calls a second over 3 instances, so 2 calls every second go to the dead one.",
        bn: "api 2 বন্ধ হয়। রেজিস্ট্রি এখনো জানে না, তাই তালিকায় রাখে। উদাহরণের সংখ্যা: 3টি ইনস্ট্যান্সে প্রতি সেকেন্ডে 6 কল, তাই মৃতটিতে প্রতি সেকেন্ডে 2 কল যায়।",
      },
      changed: [{ kind: "change", text: { en: "Dead but still listed", bn: "মৃত, তবু তালিকায়" } }, { kind: "add", text: { en: "Wrong calls begin", bn: "ভুল কল শুরু" } }],
    },
    {
      title: { en: "Check fails, removed", bn: "চেক ব্যর্থ, সরানো" },
      body: {
        en: "The next check fails. The registry removes the entry, and a removed instance no longer gets requests. The CI job calls another one, with no change.",
        bn: "পরের চেক ব্যর্থ হয়। রেজিস্ট্রি এন্ট্রিটি সরায়, আর সরানো ইনস্ট্যান্স আর রিকুয়েস্ট পায় না। CI জব অন্যটিকে কল করে, কিছু বদলাতে হয় না।",
      },
      changed: [{ kind: "change", text: { en: "Pool: 2, dead one removed", bn: "পুল: 2, মৃতটি সরানো" } }],
    },
    {
      title: { en: "A new instance joins", bn: "নতুন ইনস্ট্যান্স যোগ" },
      body: {
        en: "A new instance registers. Its check starts as critical, so it gets no calls until a check passes. The CI job needs no restart.",
        bn: "একটি নতুন ইনস্ট্যান্স রেজিস্টার করে। তার চেক critical হিসেবে শুরু হয়, তাই চেক পাস না করা পর্যন্ত সে কল পায় না। CI জবকে রিস্টার্ট করতে হয় না।",
      },
      changed: [{ kind: "add", text: { en: "New entry, critical", bn: "নতুন এন্ট্রি, critical" } }],
    },
    {
      title: { en: "Break it: slow checks", bn: "ভাঙুন: ধীর চেক" },
      body: {
        en: "The new instance passed, then crashes too. Drag the slider: the longer the check interval, the longer the registry keeps a dead entry and the more calls fail. Example numbers.",
        bn: "নতুনটি পাস করেছিল, এখন সেটাও বন্ধ হয়। স্লাইডার (slider) টানুন: চেকের ব্যবধান যত বড়, রেজিস্ট্রি তত বেশি সময় মৃত এন্ট্রি রাখে ও তত বেশি কল ব্যর্থ হয়। উদাহরণের সংখ্যা।",
      },
      changed: [{ kind: "change", text: { en: "Wrong calls follow the interval", bn: "ভুল কল ব্যবধান মেনে চলে" } }],
    },
  ],
  learn: [
    { text: { en: "Why a new check starts critical", bn: "নতুন চেক কেন critical-এ শুরু হয়" }, step: 0 },
    { text: { en: "How a caller finds an instance by name", bn: "কলার নাম ধরে ইনস্ট্যান্স কীভাবে খোঁজে" }, step: 3 },
    { text: { en: "How a dead instance leaves the pool", bn: "মৃত ইনস্ট্যান্স কীভাবে পুল ছাড়ে" }, step: 5 },
    { text: { en: "Why a slow check means more wrong calls", bn: "ধীর চেকে কেন ভুল কল বাড়ে" }, step: 7 },
  ],
  recap: {
    en: "The registry lists only instances that pass a check, and callers ask it by name. Between a crash and the next check, the registry still lists the dead one. A longer interval means more failed calls. The call rate and interval are example numbers.",
    bn: "রেজিস্ট্রি শুধু চেকে পাস করা ইনস্ট্যান্স তালিকায় রাখে, আর কলাররা নাম ধরে জিজ্ঞেস করে। বন্ধ হওয়া আর পরের চেকের মাঝে রেজিস্ট্রি মৃতটিকে তালিকায় রাখে। ব্যবধান বড় হলে ব্যর্থ কল বাড়ে। কলের হার ও ব্যবধান উদাহরণের সংখ্যা।",
  },
};
