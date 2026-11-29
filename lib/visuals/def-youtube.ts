import type { VisualDef } from "./defs.ts";

/** The text of the YouTube visual. The file size, part size and rung bitrates are example numbers. */
export const DEF: VisualDef = {
  id: "youtube",
  title: { en: "One upload becomes many versions", bn: "একটা আপলোড থেকে অনেকগুলো সংস্করণ" },
  promise: {
    en: "Upload a big file in parts, see it turn into several resolutions, then drag the network speed and watch the quality change while the video keeps playing.",
    bn: "একটা বড় ফাইল অংশে অংশে আপলোড করুন, দেখুন সেটা কয়েকটা রেজোলিউশনে বদলায়, তারপর নেটওয়ার্কের গতি টেনে দেখুন ভিডিও না থেমে মান বদলায়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Ask to upload", bn: "আপলোড চান" },
      body: {
        en: "The creator app asks the API server. The server gives back a video ID and a pre-signed URL, a short-lived link. The video bytes will not pass through the server.",
        bn: "ক্রিয়েটর অ্যাপ API server-কে জিজ্ঞেস করে। সার্ভার একটা video ID আর একটা pre-signed URL দেয়, যা অল্প সময়ের লিঙ্ক। ভিডিওর bytes সার্ভারের ভেতর দিয়ে যাবে না।",
      },
      changed: [{ kind: "add", text: { en: "Video ID + signed link", bn: "video ID + সাইন করা লিঙ্ক" } }],
    },
    {
      title: { en: "Send the parts", bn: "অংশগুলো পাঠান" },
      body: {
        en: "The app cuts the file into parts and sends them straight to blob storage. Example numbers: a 450 MB file and 100 MB parts make 5 parts.",
        bn: "অ্যাপ ফাইলটা কয়েকটা অংশে কেটে সরাসরি blob storage-এ পাঠায়। উদাহরণের সংখ্যা: 450 MB ফাইল আর 100 MB অংশে মোট 5টা অংশ।",
      },
      changed: [{ kind: "add", text: { en: "Parts go to blob storage", bn: "অংশ যায় blob storage-এ" } }],
    },
    {
      title: { en: "One part fails", bn: "একটা অংশ ব্যর্থ" },
      body: {
        en: "Part 3 fails. The app sends only that part again. The other parts stay, and the upload does not start from zero. Example: part 3.",
        bn: "3 নম্বর অংশ ব্যর্থ হয়। অ্যাপ শুধু ওই অংশটা আবার পাঠায়। বাকি অংশ থেকে যায়, আপলোড শূন্য থেকে শুরু হয় না। উদাহরণ: অংশ 3।",
      },
      changed: [{ kind: "change", text: { en: "Only part 3 is sent again", bn: "শুধু অংশ 3 আবার যায়" } }],
    },
    {
      title: { en: "Transcode", bn: "ট্রান্সকোড" },
      body: {
        en: "Workers turn the raw file into 6 or more resolutions, each cut into short segments. This runs in the background and takes about 10 to 30 minutes. The rung bitrates are examples.",
        bn: "ওয়ার্কাররা raw ফাইলকে 6 বা তার বেশি রেজোলিউশনে বদলায়, প্রতিটা ছোট segment-এ কাটা। কাজটা পেছনে চলে, প্রায় 10 থেকে 30 মিনিট লাগে। bitrate-গুলো উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "6 resolutions of segments", bn: "segment-সহ 6টা রেজোলিউশন" } }],
    },
    {
      title: { en: "Write the manifest", bn: "ম্যানিফেস্ট লিখুন" },
      body: {
        en: "The versions go back into blob storage with a manifest, a list of the versions and segments. The player will read this list to choose.",
        bn: "সংস্করণগুলো একটা manifest-সহ আবার blob storage-এ যায়। manifest হলো সংস্করণ আর segment-এর তালিকা। প্লেয়ার বেছে নিতে এই তালিকা পড়বে।",
      },
      changed: [{ kind: "add", text: { en: "Manifest: list of versions", bn: "manifest: সংস্করণের তালিকা" } }],
    },
    {
      title: { en: "Play from the CDN", bn: "CDN থেকে চালান" },
      body: {
        en: "The viewer gets the manifest and pulls small segments from the nearest CDN server. The player picks the highest version that fits the network. Example network: 10 Mbps.",
        bn: "দর্শক manifest পায় আর সবচেয়ে কাছের CDN সার্ভার থেকে ছোট segment টানে। নেটওয়ার্কে যা ধরে, প্লেয়ার তার সবচেয়ে ভালো সংস্করণ বেছে নেয়। উদাহরণ: 10 Mbps।",
      },
      changed: [{ kind: "add", text: { en: "Picked: 1080p at 10 Mbps", bn: "বাছাই: 10 Mbps-এ 1080p" } }, { kind: "add", text: { en: "Slider: network speed", bn: "স্লাইডার: নেটওয়ার্কের গতি" } }],
    },
    {
      title: { en: "Network drops", bn: "নেটওয়ার্ক কমে" },
      body: {
        en: "The network gets slower, so the player steps down to a lower resolution. The picture is softer, but the video does not stop. Drag the slider to try other speeds.",
        bn: "নেটওয়ার্ক ধীর হলে প্লেয়ার নিচের রেজোলিউশনে নামে। ছবি কিছুটা ঝাপসা হয়, কিন্তু ভিডিও থামে না। অন্য গতি দেখতে স্লাইডার টানুন।",
      },
      changed: [{ kind: "change", text: { en: "Quality steps down, no stall", bn: "মান নামে, থামে না" } }],
    },
    {
      title: { en: "Break it: old link", bn: "ভাঙুন: পুরোনো লিঙ্ক" },
      body: {
        en: "Use the pre-signed link after it expires. Blob storage refuses the upload. A tester checks that this refusal happens.",
        bn: "pre-signed লিঙ্কের মেয়াদ শেষের পর সেটা ব্যবহার করুন। blob storage আপলোড প্রত্যাখ্যান করে। টেস্টার যাচাই করে যে এই প্রত্যাখ্যান হচ্ছে।",
      },
      changed: [{ kind: "change", text: { en: "Expired link: upload refused", bn: "মেয়াদ শেষ লিঙ্ক: আপলোড প্রত্যাখ্যান" } }],
    },
  ],
  learn: [
    { text: { en: "Why the video bytes skip the API server", bn: "ভিডিওর bytes কেন API server এড়িয়ে যায়" }, step: 0 },
    { text: { en: "How a failed part is sent again alone", bn: "ব্যর্থ অংশ কীভাবে একা আবার যায়" }, step: 2 },
    { text: { en: "What transcoding and the manifest do", bn: "ট্রান্সকোডিং আর manifest কী করে" }, step: 4 },
    { text: { en: "How adaptive bitrate keeps the video playing", bn: "adaptive bitrate কীভাবে ভিডিও চালু রাখে" }, step: 6 },
  ],
  recap: {
    en: "The file goes straight to blob storage in parts, and only a failed part repeats. Workers make many versions. The player picks one from the manifest by network speed, so the quality changes and the video does not stop.",
    bn: "ফাইল অংশে অংশে সরাসরি blob storage-এ যায়, শুধু ব্যর্থ অংশ আবার যায়। ওয়ার্কাররা অনেক সংস্করণ বানায়। প্লেয়ার নেটওয়ার্কের গতি দেখে manifest থেকে একটা বাছে, তাই মান বদলায়, ভিডিও থামে না।",
  },
};
