import type { VisualDef } from "./defs.ts";

/** The text of the voice-agent turn visual. The times are example numbers, not measured. */
export const DEF: VisualDef = {
  id: "voice-agents-turn",
  title: { en: "One voice turn, timed", bn: "একটা ভয়েস পালা, সময় মেপে" },
  promise: {
    en: "Time a single call turn and tune the silence setting between cutting the caller off and answering too late.",
    bn: "একটা কলের পালার সময় মাপুন, আর নীরবতার সেটিং এমনভাবে ঠিক করুন যাতে কলারকে না কাটে, আবার উত্তরও দেরিতে না আসে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Caller speaks", bn: "কলার কথা বলে" },
      body: {
        en: "The caller speaks into a phone or an app. The audio goes over a transport to the agent. The turn is not over yet: the agent only hears sound.",
        bn: "কলার ফোনে বা অ্যাপে কথা বলে। অডিও একটা transport দিয়ে এজেন্টের কাছে যায়। পালা এখনও শেষ হয়নি: এজেন্ট শুধু আওয়াজ শোনে।",
      },
      changed: [{ kind: "add", text: { en: "Caller audio goes to the agent", bn: "কলারের অডিও এজেন্টের কাছে যায়" } }],
    },
    {
      title: { en: "VAD hears silence", bn: "VAD নীরবতা শোনে" },
      body: {
        en: "Voice activity detection (VAD) finds when the caller stops speaking. The agent waits for silence_duration_ms of quiet before it acts. Move the slider to change it.",
        bn: "Voice activity detection (VAD) ধরে কলার কখন কথা থামায়। কাজ শুরুর আগে এজেন্ট silence_duration_ms সময় নীরবতার জন্য অপেক্ষা করে। স্লাইডার সরিয়ে বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Silence wait: silence_duration_ms", bn: "নীরবতার অপেক্ষা: silence_duration_ms" } }],
    },
    {
      title: { en: "Turn is ended", bn: "পালা শেষ হয়" },
      body: {
        en: "When the silence lasts long enough, the VAD ends the turn. The delay is measured from the end of the caller's speech, so all of this silence is added to the delay.",
        bn: "নীরবতা যথেষ্ট লম্বা হলে VAD পালা শেষ করে। দেরি মাপা হয় কলারের কথা শেষ হওয়া থেকে, তাই এই পুরো নীরবতা দেরির সাথে যোগ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Red tick: end of turn", bn: "লাল দাগ: পালা শেষ" } }],
    },
    {
      title: { en: "Agent calls a tool", bn: "এজেন্ট টুল কল করে" },
      body: {
        en: "The agent understands the request and calls a tool, for example to look up an order. In the tutorial's view, tool calls often cause slow turns. Example numbers: tool 400 ms.",
        bn: "এজেন্ট অনুরোধটা বোঝে আর টুল কল করে, যেমন একটা অর্ডার খুঁজে দেখা। টিউটোরিয়ালের মতে টুল কল প্রায়ই ধীর পালার কারণ। নমুনা সংখ্যা: টুল 400 ms।",
      },
      changed: [{ kind: "add", text: { en: "Tool time: 400 ms (example)", bn: "টুলের সময়: 400 ms (নমুনা)" } }],
    },
    {
      title: { en: "First audio plays", bn: "প্রথম অডিও বাজে" },
      body: {
        en: "The model starts the answer and the first audio plays. Delay = silence + tool + model. Example numbers: model 500 ms. A shorter silence setting ends the turn sooner.",
        bn: "মডেল উত্তর শুরু করে আর প্রথম অডিও বাজে। দেরি = নীরবতা + টুল + মডেল। নমুনা সংখ্যা: মডেল 500 ms। নীরবতার সেটিং ছোট হলে পালা তাড়াতাড়ি শেষ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Delay = silence + tool + model", bn: "দেরি = নীরবতা + টুল + মডেল" } }, { kind: "add", text: { en: "First audio flag", bn: "প্রথম অডিওর পতাকা" } }],
    },
    {
      title: { en: "Caller barges in", bn: "কলার মাঝে ঢুকে পড়ে" },
      body: {
        en: "The caller speaks while the agent talks (barge-in). The Realtime server stops the answer and sends a response.done event with status cancelled. A tester checks that the agent listens.",
        bn: "এজেন্ট কথা বলার সময় কলার কথা বলে ওঠে (barge-in)। Realtime সার্ভার উত্তর থামায় আর status cancelled সহ response.done ইভেন্ট পাঠায়। টেস্টার দেখে এজেন্ট শোনে কিনা।",
      },
      changed: [{ kind: "change", text: { en: "Answer cancelled by the caller", bn: "কলার উত্তরটা বাতিল করে" } }],
    },
    {
      title: { en: "Pause mid-sentence", bn: "কথার মাঝে বিরতি" },
      body: {
        en: "Break it: the caller pauses to think (example: 600 ms). If the setting is shorter than the pause, the agent cuts in. A longer setting is safe but delays every answer.",
        bn: "ভেঙে দেখুন: কলার ভাবার জন্য থামে (নমুনা: 600 ms)। সেটিং বিরতির চেয়ে ছোট হলে এজেন্ট ঢুকে পড়ে। বড় সেটিং নিরাপদ, কিন্তু প্রতিটা উত্তর দেরি করে।",
      },
      changed: [{ kind: "add", text: { en: "Caller pause: 600 ms (example)", bn: "কলারের বিরতি: 600 ms (নমুনা)" } }, { kind: "change", text: { en: "Slider: cut-off or delay", bn: "স্লাইডার: কেটে দেওয়া বা দেরি" } }],
    },
  ],
  learn: [
    { text: { en: "What silence_duration_ms does", bn: "silence_duration_ms কী করে" }, step: 1 },
    { text: { en: "What makes up the delay to first audio", bn: "প্রথম অডিও পর্যন্ত দেরি কী দিয়ে গড়া" }, step: 4 },
    { text: { en: "What happens on a barge-in", bn: "barge-in হলে কী ঘটে" }, step: 5 },
    { text: { en: "Why no setting avoids both cut-offs and delay", bn: "কোনো সেটিংই কেন কাটা আর দেরি দুটোই এড়াতে পারে না" }, step: 6 },
  ],
  recap: {
    en: "A short silence_duration_ms ends the turn sooner but cuts callers off at a pause. A long one is safe but delays every answer. The times are example numbers, not measured.",
    bn: "ছোট silence_duration_ms পালা তাড়াতাড়ি শেষ করে, কিন্তু বিরতিতে কলারকে কেটে দেয়। বড় সেটিং নিরাপদ, কিন্তু প্রতিটা উত্তর দেরি করে। সময়গুলো নমুনা সংখ্যা, মাপা নয়।",
  },
};
