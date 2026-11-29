import type { VisualDef } from "./defs.ts";

/** The text of the "Stages and checks" visual. */
export const DEF: VisualDef = {
  id: "k6-stages-and-checks",
  title: { en: "Stages ramp, they do not jump", bn: "stage লাফ দেয় না, ধীরে ধীরে বাড়ে" },
  promise: {
    en: "Move along the time of a k6 test, watch the VU count climb in a straight line, then see why a failed check needs a threshold.",
    bn: "k6 test-এর সময়ের ওপর দিয়ে চলুন, VU সংখ্যা সরলরেখায় বাড়তে দেখুন, তারপর দেখুন ব্যর্থ check-এর জন্য কেন threshold লাগে।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Stage 1 ramps up", bn: "প্রথম stage বাড়ে" },
      body: {
        en: "Stage 1 lasts 1 minute with a target of 50. k6 starts from startVUs, which is 1 by default, and raises the VU count in a straight line to 50.",
        bn: "প্রথম stage ১ মিনিটের, target 50। k6 শুরু করে startVUs থেকে, যার default 1, আর VU সংখ্যা সরলরেখায় 50 পর্যন্ত বাড়ায়।",
      },
      changed: [
        { kind: "add", text: { en: "Stage 1: 1 to 50 VUs", bn: "stage 1: 1 থেকে 50 VU" } },
        { kind: "add", text: { en: "startVUs default: 1", bn: "startVUs-এর default: 1" } },
      ],
    },
    {
      title: { en: "Stage 2 keeps ramping", bn: "দ্বিতীয় stage-ও বাড়ে" },
      body: {
        en: "Stage 2 lasts 3 minutes with a target of 200. The line goes on from 50 VUs. Half way, at 2:30, it is at 125 VUs. Drag the slider along the time.",
        bn: "দ্বিতীয় stage ৩ মিনিটের, target 200। রেখা 50 VU থেকে চলতে থাকে। মাঝপথে, 2:30-এ, সংখ্যা 125 VU। স্লাইডার টেনে সময়ের ওপর দিয়ে চলুন।",
      },
      changed: [
        { kind: "add", text: { en: "Stage 2: 50 to 200 VUs", bn: "stage 2: 50 থেকে 200 VU" } },
        { kind: "add", text: { en: "Slider: move along the time", bn: "স্লাইডার: সময়ের ওপর চলুন" } },
      ],
    },
    {
      title: { en: "Not flat at 200", bn: "200-তে সমান নয়" },
      body: {
        en: "The owner's first script had a comment “stay at 200 users”. That is wrong. The test reaches 200 VUs only at the end of stage 2, at 4:00.",
        bn: "owner-এর প্রথম script-এর comment-এ ছিল “stay at 200 users”। এটা ভুল। test 200 VU-তে পৌঁছায় শুধু stage 2-এর শেষে, 4:00-তে।",
      },
      changed: [
        { kind: "add", text: { en: "Wrong comment, crossed out", bn: "ভুল comment, কেটে দেওয়া" } },
        { kind: "change", text: { en: "200 VUs only at 4:00", bn: "200 VU শুধু 4:00-তে" } },
      ],
    },
    {
      title: { en: "Stage 3 ramps down", bn: "তৃতীয় stage কমে" },
      body: {
        en: "Stage 3 lasts 2 minutes with a target of 0. Each VU sleeps 1 s, so about 1 iteration a second. Average VUs of 25, 125 and 100 give about 1,500 + 22,500 + 12,000 = 36,000.",
        bn: "তৃতীয় stage ২ মিনিটের, target 0। প্রতিটা VU ১ সেকেন্ড sleep করে, তাই প্রতি সেকেন্ডে প্রায় ১টা iteration। গড় 25, 125 ও 100 VU-তে প্রায় 1,500 + 22,500 + 12,000 = 36,000।",
      },
      changed: [
        { kind: "add", text: { en: "Stage 3: 200 to 0 VUs", bn: "stage 3: 200 থেকে 0 VU" } },
        { kind: "add", text: { en: "Chip 36,030: line starts at 1 VU", bn: "চিপ 36,030: রেখা 1 VU থেকে শুরু" } },
      ],
    },
    {
      title: { en: "Checks run each time", bn: "প্রতিবার check চলে" },
      body: {
        en: "Each iteration runs two checks: status is 200, and response time under 500 ms. That is 2 checks per iteration. The owner's run: 36,018 iterations gave 72,036 checks.",
        bn: "প্রতিটা iteration-এ দুটো check চলে: status 200, আর response time 500 ms-এর কম। মানে প্রতি iteration-এ ২টা check। owner-এর run-এ 36,018 iteration-এ 72,036 check হয়েছিল।",
      },
      changed: [
        { kind: "add", text: { en: "2 checks per iteration", bn: "প্রতি iteration-এ 2 check" } },
        { kind: "add", text: { en: "Checks counter, about 72,000", bn: "check গণনা, প্রায় 72,000" } },
      ],
    },
    {
      title: { en: "A check fails, test passes", bn: "check ব্যর্থ, test পাস" },
      body: {
        en: "When a check fails, the script keeps running and k6 gives no failed exit status. Here 5 % of the checks fail (example number), and the test still ends as a pass.",
        bn: "check ব্যর্থ হলে script চলতে থাকে, আর k6 failed exit status দেয় না। এখানে ৫ % check ব্যর্থ (নমুনা সংখ্যা), তবু test পাস হিসেবে শেষ হয়।",
      },
      changed: [
        { kind: "change", text: { en: "Pass rate: 95 % (example)", bn: "সফলতার হার: 95 % (নমুনা)" } },
        { kind: "change", text: { en: "Exit status: still ok", bn: "exit status: তবু ঠিক" } },
      ],
    },
    {
      title: { en: "A threshold fails it", bn: "threshold ব্যর্থ করায়" },
      body: {
        en: "Add the threshold checks: ['rate>0.99']. It passes only when more than 99 % of the checks pass. At 95 % (example) it fails, so CI sees a failed exit status.",
        bn: "threshold যোগ করুন: checks: ['rate>0.99']। এটা পাস করে শুধু যখন ৯৯ %-এর বেশি check পাস করে। 95 %-এ (নমুনা) এটা ব্যর্থ, তাই CI একটা failed exit status দেখে।",
      },
      changed: [
        { kind: "add", text: { en: "Threshold line at 99 %", bn: "99 %-এ threshold রেখা" } },
        { kind: "change", text: { en: "Exit status: failed", bn: "exit status: ব্যর্থ" } },
      ],
    },
    {
      title: { en: "Hold the load flat", bn: "load সমান রাখুন" },
      body: {
        en: "A stage with the same target as the one before keeps the load flat. This script ramps to 200 VUs, holds 3 minutes, then ramps down. By the same estimate: about 57,000 iterations (example numbers).",
        bn: "আগের stage-এর সমান target-এর একটা stage load সমান রাখে। এই script 200 VU পর্যন্ত বাড়ে, ৩ মিনিট ধরে রাখে, তারপর কমে। একই হিসাবে প্রায় 57,000 iteration (নমুনা সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "Flat stage: 200, then 200", bn: "সমান stage: 200, তারপর 200" } },
        { kind: "change", text: { en: "Checks pass again: 100 %", bn: "check আবার পাস: 100 %" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Stages ramp in a straight line", bn: "stage সরলরেখায় বাড়ে বা কমে" }, step: 1 },
    { text: { en: "200 VUs only at the end of stage 2", bn: "200 VU শুধু stage 2-এর শেষে" }, step: 2 },
    { text: { en: "Iterations: average VUs times seconds", bn: "iteration: গড় VU গুণ সেকেন্ড" }, step: 3 },
    { text: { en: "A failed check does not fail the test", bn: "ব্যর্থ check test ব্যর্থ করে না" }, step: 5 },
    { text: { en: "A threshold on checks fails it", bn: "checks-এর threshold তা ব্যর্থ করায়" }, step: 6 },
  ],
  recap: {
    en: "A stage ramps in a straight line, so stage 2 reaches 200 VUs only at its end. A failed check does not fail the test; a threshold such as checks: ['rate>0.99'] does.",
    bn: "একটা stage সরলরেখায় বাড়ে, তাই stage 2 200 VU-তে পৌঁছায় শুধু শেষে। ব্যর্থ check test ব্যর্থ করে না; checks: ['rate>0.99']-এর মতো threshold তা করে।",
  },
};
