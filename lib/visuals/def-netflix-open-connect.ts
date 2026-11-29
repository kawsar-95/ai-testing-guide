import type { VisualDef } from "./defs.ts";

/** The text of the Netflix Open Connect visual. The distances and the bitrate ladder are example numbers. */
export const DEF: VisualDef = {
  id: "netflix-open-connect",
  title: { en: "Pressing play at Netflix", bn: "Netflix-এ Play চাপা" },
  promise: {
    en: "Follow a play request through the AWS services to a nearby OCA that sends the video. Then break that OCA.",
    bn: "একটা play অনুরোধ AWS সার্ভিসের ভেতর দিয়ে কাছের একটা OCA পর্যন্ত অনুসরণ করুন, যে ভিডিও পাঠায়। তারপর সেই OCA ভেঙে দিন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "OCAs report health", bn: "OCA স্বাস্থ্য জানায়" },
      body: {
        en: "Before anyone plays, the OCAs report their health, routes and stored files to the control plane in AWS. The steering service uses this later.",
        bn: "কেউ play করার আগেই OCA-গুলো AWS-এর control plane-কে তাদের স্বাস্থ্য, রুট ও সংরক্ষিত ফাইল জানায়। steering সার্ভিস পরে এটা কাজে লাগায়।",
      },
      changed: [{ kind: "add", text: { en: "Health reports to the control plane", bn: "control plane-এ স্বাস্থ্য রিপোর্ট" } }],
    },
    {
      title: { en: "Press play", bn: "Play চাপুন" },
      body: {
        en: "The device asks the playback services in AWS to play a title. Playback starts in AWS, not at an OCA.",
        bn: "ডিভাইস AWS-এর প্লেব্যাক সার্ভিসকে একটা টাইটেল চালাতে বলে। প্লেব্যাক শুরু হয় AWS-এ, কোনো OCA-তে নয়।",
      },
      changed: [{ kind: "add", text: { en: "Device asks the playback services", bn: "ডিভাইস প্লেব্যাক সার্ভিসকে বলে" } }],
    },
    {
      title: { en: "Check rights, pick files", bn: "অধিকার দেখুন, ফাইল বাছুন" },
      body: {
        en: "The playback services check rights and licences, and pick the files for this device and network. The slider sets the example bandwidth; the ladder 0.3 to 8 Mbps is example numbers.",
        bn: "প্লেব্যাক সার্ভিস অধিকার ও লাইসেন্স যাচাই করে এবং এই ডিভাইস ও নেটওয়ার্কের জন্য ফাইল বাছে। স্লাইডার নমুনা ব্যান্ডউইডথ ঠিক করে; 0.3 থেকে 8 Mbps ধাপগুলো নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Rights checked, files picked", bn: "অধিকার যাচাই, ফাইল বাছাই" } }, { kind: "add", text: { en: "Bitrate level from bandwidth", bn: "ব্যান্ডউইডথ থেকে বিটরেট লেভেল" } }],
    },
    {
      title: { en: "Steering picks OCAs", bn: "steering OCA বাছে" },
      body: {
        en: "The steering service picks OCAs by file availability, health and network distance. Here it takes the healthy OCA with the lowest distance. The 10 and 30 ms are example numbers.",
        bn: "steering সার্ভিস ফাইলের উপলব্ধতা, স্বাস্থ্য ও নেটওয়ার্ক দূরত্ব দেখে OCA বাছে। এখানে সে সবচেয়ে কম দূরত্বের সুস্থ OCA নেয়। 10 ও 30 ms নমুনা সংখ্যা।",
      },
      changed: [{ kind: "add", text: { en: "Distance to each OCA", bn: "প্রতিটা OCA-র দূরত্ব" } }, { kind: "add", text: { en: "Steering picks OCA A", bn: "steering OCA A বাছে" } }],
    },
    {
      title: { en: "URLs go to the device", bn: "URL ডিভাইসে যায়" },
      body: {
        en: "The steering service makes the URLs of the picked OCAs. They go back through the playback services to the device. The device now knows where to get the video.",
        bn: "steering সার্ভিস বাছা OCA-গুলোর URL বানায়। সেগুলো প্লেব্যাক সার্ভিস হয়ে ডিভাইসে ফিরে যায়। ডিভাইস এখন জানে ভিডিও কোথায় পাবে।",
      },
      changed: [{ kind: "add", text: { en: "URLs sent back to the device", bn: "URL ডিভাইসে ফেরত" } }],
    },
    {
      title: { en: "Nearest OCA sends video", bn: "কাছের OCA ভিডিও পাঠায়" },
      body: {
        en: "The OCA sends the video files over HTTP or HTTPS. The video comes from the OCA, not from AWS. OCAs keep no member data, such as viewing history.",
        bn: "OCA HTTP বা HTTPS দিয়ে ভিডিও ফাইল পাঠায়। ভিডিও আসে OCA থেকে, AWS থেকে নয়। OCA মেম্বারের ডেটা, যেমন দেখার ইতিহাস, রাখে না।",
      },
      changed: [{ kind: "add", text: { en: "Video from OCA A at 10 ms", bn: "OCA A থেকে ভিডিও, 10 ms" } }, { kind: "change", text: { en: "AWS sends no video", bn: "AWS ভিডিও পাঠায় না" } }],
    },
    {
      title: { en: "Break it: OCA fails", bn: "ভাঙুন: OCA ব্যর্থ" },
      body: {
        en: "Now the nearest OCA fails. It stops sending video and stops reporting health. This is the tutorial's own test idea, with example numbers. Use the switch to fail it earlier.",
        bn: "এবার সবচেয়ে কাছের OCA ব্যর্থ হয়। সে ভিডিও পাঠানো ও স্বাস্থ্য জানানো বন্ধ করে। এটা টিউটোরিয়ালের নিজস্ব টেস্ট ধারণা, নমুনা সংখ্যা সহ। সুইচ দিয়ে আগেই ব্যর্থ করা যায়।",
      },
      changed: [{ kind: "change", text: { en: "OCA A is down", bn: "OCA A বন্ধ" } }, { kind: "change", text: { en: "Healthy OCAs: 1 / 2", bn: "সুস্থ OCA: 1 / 2" } }],
    },
    {
      title: { en: "Next OCA takes over", bn: "পরের OCA নেয়" },
      body: {
        en: "The device already has the URLs of the other picked OCA. It gets the chunks from there, 30 ms away. The user sees at most a short pause. Steering now skips the OCA that is down.",
        bn: "ডিভাইসের কাছে বাছা অন্য OCA-র URL আগেই আছে। সে সেখান থেকে চাংক পায়, 30 ms দূর থেকে। ব্যবহারকারী বড়জোর অল্প বিরতি দেখে। steering এখন বন্ধ OCA বাদ দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Video from OCA B at 30 ms", bn: "OCA B থেকে ভিডিও, 30 ms" } }],
    },
  ],
  learn: [
    { text: { en: "Playback starts in AWS, video comes from OCAs", bn: "প্লেব্যাক শুরু AWS-এ, ভিডিও আসে OCA থেকে" }, step: 5 },
    { text: { en: "What steering looks at: files, health, distance", bn: "steering কী দেখে: ফাইল, স্বাস্থ্য, দূরত্ব" }, step: 3 },
    { text: { en: "How the bitrate level follows the bandwidth", bn: "ব্যান্ডউইডথ অনুযায়ী বিটরেট লেভেল কীভাবে বদলায়" }, step: 2 },
    { text: { en: "What happens when the nearest OCA fails", bn: "কাছের OCA ব্যর্থ হলে কী হয়" }, step: 7 },
  ],
  recap: {
    en: "AWS starts the playback and steers. The video comes from the healthy OCA with the lowest distance. If it fails, the next OCA sends the video. The distances and the ladder are example numbers.",
    bn: "AWS প্লেব্যাক শুরু করে ও steering করে। ভিডিও আসে সবচেয়ে কম দূরত্বের সুস্থ OCA থেকে। সেটা ব্যর্থ হলে পরের OCA ভিডিও পাঠায়। দূরত্ব আর ধাপগুলো নমুনা সংখ্যা।",
  },
};
