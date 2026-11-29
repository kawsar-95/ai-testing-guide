import type { VisualDef } from "./defs.ts";

/** The text of the prospective-memory visual. */
export const DEF: VisualDef = {
  id: "prospective-memory",
  title: { en: "A reminder that must fire", bn: "যে রিমাইন্ডার চলতেই হবে" },
  promise: { en: "Schedule a 4 pm reminder and see when it fires, is late, or is lost.", bn: "৪টার রিমাইন্ডার সেট করুন আর দেখুন সেটা কখন চলে, কখন দেরি হয়, কখন হারায়।" },
  minutes: 2,
  steps: [
    {
      title: { en: "Ask for a reminder", bn: "রিমাইন্ডার চান" },
      body: { en: "At 2 pm the tester writes: “At 4 pm, remind me to rerun the checkout suite.” The prompt goes to Claude Code. Example numbers: the times are the page’s own example.", bn: "দুপুর ২টায় টেস্টার লেখেন: “৪টায় checkout suite আবার চালানোর কথা মনে করিয়ে দাও।” প্রম্পট Claude Code-এ যায়। উদাহরণ সংখ্যা: সময়গুলো পেজের নিজের উদাহরণ।" },
      changed: [{ kind: "add", text: { en: "The “what” and the “when”", bn: "“কী” আর “কখন”" } }],
    },
    {
      title: { en: "Scheduler stores it", bn: "শিডিউলার রেখে দেয়" },
      body: { en: "Claude Code stores a one-shot task: the prompt and the due time, 16:00 local time. The model does not remember the time. The scheduler does.", bn: "Claude Code একটা one-shot task রাখে: প্রম্পট আর নির্ধারিত সময়, স্থানীয় সময় 16:00। মডেল সময় মনে রাখে না। শিডিউলার রাখে।" },
      changed: [{ kind: "add", text: { en: "Task: prompt + due 16:00", bn: "টাস্ক: প্রম্পট + 16:00" } }],
    },
    {
      title: { en: "Claude is busy", bn: "Claude ব্যস্ত" },
      body: { en: "At 4 pm Claude is busy with a long refactor. A task fires only while Claude Code runs and is idle, so it waits. Drag the slider. Example numbers: busy minutes.", bn: "৪টায় Claude একটা বড় refactor নিয়ে ব্যস্ত। Claude Code চালু ও idle থাকলেই টাস্ক চলে, তাই সে অপেক্ষা করে। স্লাইডার টানুন। উদাহরণ সংখ্যা: ব্যস্ত মিনিট।" },
      changed: [{ kind: "add", text: { en: "Claude busy past 16:00", bn: "16:00-এর পরেও Claude ব্যস্ত" } }, { kind: "change", text: { en: "Task waits in the scheduler", bn: "টাস্ক শিডিউলারে অপেক্ষা করে" } }],
    },
    {
      title: { en: "Fires once, when idle", bn: "একবার চলে, idle হলে" },
      body: { en: "When Claude becomes idle, the task fires one time. It does not fire once per missed minute. The reminder is late by the busy time, but it arrives.", bn: "Claude idle হলে টাস্ক একবার চলে। প্রতিটি মিস হওয়া মিনিটের জন্য আলাদা করে চলে না। রিমাইন্ডার ব্যস্ত সময় পরিমাণ দেরিতে আসে, কিন্তু আসে।" },
      changed: [{ kind: "add", text: { en: "Fires 1 / 1, then deletes itself", bn: "চলে 1 / 1, তারপর মুছে যায়" } }, { kind: "change", text: { en: "Delay = busy minutes", bn: "দেরি = ব্যস্ত মিনিট" } }],
    },
    {
      title: { en: "Close the terminal", bn: "টার্মিনাল বন্ধ করুন" },
      body: { en: "On another day the tester closes the terminal at 3:30 pm. The session is closed, so Claude Code is not running. Example numbers: the page’s own times.", bn: "আরেকদিন টেস্টার সাড়ে ৩টায় টার্মিনাল বন্ধ করেন। সেশন বন্ধ, তাই Claude Code চালু নেই। উদাহরণ সংখ্যা: পেজের নিজের সময়।" },
      changed: [{ kind: "change", text: { en: "Session closed at 15:30", bn: "সেশন বন্ধ, 15:30" } }],
    },
    {
      title: { en: "It never fires", bn: "কখনো চলে না" },
      body: { en: "At 4 pm nothing fires, and nothing warns the tester. Session tasks fire only while Claude Code runs. With --resume, a one-shot task whose time has passed is not restored.", bn: "৪টায় কিছুই চলে না, আর টেস্টারকে কিছুই জানানো হয় না। Claude Code চালু থাকলেই session task চলে। --resume দিলেও সময় পার হওয়া one-shot task ফেরে না।" },
      changed: [{ kind: "change", text: { en: "Fires 0 / 1, no warning", bn: "চলেছে 0 / 1, কোনো সতর্কতা নেই" } }],
    },
    {
      title: { en: "Event cue: build red", bn: "ইভেন্ট কিউ: build লাল" },
      body: { en: "“When the build turns red, tell me which test broke” is event-based, not time-based. There is no due time. The agent must notice the event while it does other work.", bn: "“build লাল হলে জানাও কোন test ভেঙেছে” time-based নয়, event-based। কোনো নির্ধারিত সময় নেই। অন্য কাজের মাঝেই agent-কে ঘটনাটি খেয়াল করতে হবে।" },
      changed: [{ kind: "add", text: { en: "Event cue, no clock", bn: "ইভেন্ট কিউ, ঘড়ি নেই" } }],
    },
  ],
  learn: [
    { text: { en: "The scheduler keeps the task, not the model", bn: "শিডিউলার টাস্ক রাখে, মডেল নয়" }, step: 1 },
    { text: { en: "A busy agent fires late, but only once", bn: "ব্যস্ত agent দেরিতে চালায়, কিন্তু একবারই" }, step: 3 },
    { text: { en: "A closed session loses the reminder silently", bn: "বন্ধ সেশনে রিমাইন্ডার চুপচাপ হারায়" }, step: 5 },
    { text: { en: "Event cues have no due time", bn: "ইভেন্ট কিউর কোনো নির্ধারিত সময় নেই" }, step: 6 },
  ],
  recap: { en: "Busy only delays the reminder. Closing the session loses it with no warning. Minute values are examples.", bn: "ব্যস্ত থাকলে রিমাইন্ডার শুধু দেরি হয়। সেশন বন্ধ করলে কোনো সতর্কতা ছাড়াই সেটা হারায়। মিনিটের মান উদাহরণ।" },
};
