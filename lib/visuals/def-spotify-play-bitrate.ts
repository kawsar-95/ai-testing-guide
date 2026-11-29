import type { VisualDef } from "./defs.ts";

/** The text of the Spotify play visual. Numbers marked "example" are not from the page. */
export const DEF: VisualDef = {
  id: "spotify-play-bitrate",
  title: { en: "Press play, then the signal drops", bn: "প্লে চাপুন, তারপর সিগন্যাল কমে যায়" },
  promise: {
    en: "Follow one play request to the audio, then slow the network and watch the app switch to a lower bitrate instead of rebuffering.",
    bn: "একটা প্লে অনুরোধ অডিও পর্যন্ত অনুসরণ করুন, তারপর নেটওয়ার্ক ধীর করুন আর দেখুন অ্যাপ রিবাফারিংয়ের বদলে কম বিটরেটে চলে যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "App asks for the song", bn: "অ্যাপ গান চায়" },
      body: {
        en: "You tap play. The app sends GET /songs/{id} to the API server. It does not ask for sound yet. It first needs a link to the audio file.",
        bn: "আপনি প্লে চাপেন। অ্যাপ API সার্ভারকে GET /songs/{id} পাঠায়। সে এখনো শব্দ চায় না। আগে অডিও ফাইলের একটা লিংক দরকার।",
      },
      changed: [{ kind: "add", text: { en: "Request: GET /songs/{id}", bn: "অনুরোধ: GET /songs/{id}" } }],
    },
    {
      title: { en: "API checks the user", bn: "API ব্যবহারকারীকে দেখে" },
      body: {
        en: "The API server checks the JWT, a signed login token. Then it reads the song details from the SQL database.",
        bn: "API সার্ভার JWT দেখে, যা একটা সাইনড লগইন টোকেন। তারপর SQL ডেটাবেস থেকে গানের তথ্য পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "JWT check, then SQL read", bn: "JWT দেখা, তারপর SQL পড়া" } }],
    },
    {
      title: { en: "Signed URL returns", bn: "সাইনড URL ফিরে আসে" },
      body: {
        en: "The API server creates a signed URL for the audio file and sends it back. The link stops working after a few hours.",
        bn: "API সার্ভার অডিও ফাইলের জন্য একটা signed URL বানিয়ে ফেরত পাঠায়। লিংকটা কয়েক ঘণ্টা পরে কাজ করা বন্ধ করে।",
      },
      changed: [{ kind: "add", text: { en: "The app holds a signed URL", bn: "অ্যাপের কাছে signed URL আছে" } }],
    },
    {
      title: { en: "Audio in chunks", bn: "অডিও চাঙ্ক আকারে" },
      body: {
        en: "With the link, the app downloads the audio itself from the CDN, in chunks. The API server is not on this path. Example numbers: a 4 s chunk at 320 kbps is 160 KB.",
        bn: "লিংক দিয়ে অ্যাপ নিজেই CDN থেকে চাঙ্ক আকারে অডিও নামায়। API সার্ভার এই পথে নেই। উদাহরণের সংখ্যা: 320 kbps-এ 4 s-এর চাঙ্ক 160 KB।",
      },
      changed: [
        { kind: "add", text: { en: "Chunk = bitrate × 4 s ÷ 8", bn: "চাঙ্ক = বিটরেট × 4 s ÷ 8" } },
        { kind: "add", text: { en: "Audio skips the API server", bn: "অডিও API সার্ভার এড়ায়" } },
      ],
    },
    {
      title: { en: "The buffer fills", bn: "বাফার ভরে" },
      body: {
        en: "Chunks arrive faster than the song plays, so the app keeps some sound in a buffer. Example numbers: a 400 kbps network and 20 s of sound in the buffer.",
        bn: "চাঙ্ক গান চলার চেয়ে দ্রুত আসে, তাই অ্যাপ কিছু শব্দ বাফারে জমিয়ে রাখে। উদাহরণের সংখ্যা: 400 kbps নেটওয়ার্ক আর বাফারে 20 s শব্দ।",
      },
      changed: [{ kind: "add", text: { en: "Buffer: 20 s (example)", bn: "বাফার: 20 s (উদাহরণ)" } }],
    },
    {
      title: { en: "The signal drops", bn: "সিগন্যাল কমে যায়" },
      body: {
        en: "The network is now slower than 320 kbps, so each second of sound takes over a second to load. Move the slider down: the buffer drains. Example speeds.",
        bn: "নেটওয়ার্ক এখন 320 kbps-এর চেয়ে ধীর, তাই এক সেকেন্ডের শব্দ আনতে এক সেকেন্ডের বেশি লাগে। স্লাইডার নামান: বাফার খালি হয়। গতিগুলো উদাহরণ।",
      },
      changed: [{ kind: "change", text: { en: "Network below 320: buffer drains", bn: "নেটওয়ার্ক 320-এর নিচে: বাফার কমে" } }],
    },
    {
      title: { en: "Switch to lower bitrate", bn: "কম বিটরেটে যান" },
      body: {
        en: "The app moves to a lower bitrate and keeps playing. Example rule: the highest bitrate that fits the network. The grey bar shows what staying at 320 kbps would do.",
        bn: "অ্যাপ কম বিটরেটে চলে যায় আর বাজানো চালিয়ে যায়। উদাহরণ নিয়ম: নেটওয়ার্কে এঁটে যায় এমন সবচেয়ে বেশি বিটরেট। ধূসর বার দেখায় 320 kbps-এ থাকলে কী হতো।",
      },
      changed: [
        { kind: "change", text: { en: "Bitrate drops to 128 or 64", bn: "বিটরেট নামে 128 বা 64-এ" } },
        { kind: "add", text: { en: "Buffer recovers, no rebuffering", bn: "বাফার ফেরে, রিবাফারিং নেই" } },
      ],
    },
    {
      title: { en: "The link expires", bn: "লিংকের মেয়াদ শেষ" },
      body: {
        en: "A few hours later the signed URL stops working, so a copied link does not give access for ever. To keep fetching chunks, the app needs a new link from the API server.",
        bn: "কয়েক ঘণ্টা পরে signed URL কাজ করা বন্ধ করে, তাই কপি করা লিংক চিরকাল access দেয় না। চাঙ্ক আনতে থাকতে অ্যাপের API সার্ভার থেকে নতুন লিংক লাগে।",
      },
      changed: [
        { kind: "change", text: { en: "Signed URL expired", bn: "signed URL-এর মেয়াদ শেষ" } },
        { kind: "add", text: { en: "App asks the API for a new link", bn: "অ্যাপ API-কে নতুন লিংক চায়" } },
      ],
    },
  ],
  learn: [
    { text: { en: "Why audio skips the API server", bn: "অডিও কেন API সার্ভার এড়ায়" }, step: 3 },
    { text: { en: "What a bitrate and a chunk are", bn: "বিটরেট আর চাঙ্ক কী" }, step: 3 },
    { text: { en: "What the buffer does", bn: "বাফার কী কাজ করে" }, step: 4 },
    { text: { en: "How a lower bitrate avoids rebuffering", bn: "কম বিটরেট কীভাবে রিবাফারিং এড়ায়" }, step: 6 },
    { text: { en: "Why a signed URL expires", bn: "signed URL-এর মেয়াদ কেন শেষ হয়" }, step: 7 },
  ],
  recap: {
    en: "The API server only checks you and hands out a signed URL. The audio comes from the CDN in chunks. When the signal drops, a lower bitrate keeps the buffer from running dry. Speeds and buffer sizes are example numbers.",
    bn: "API সার্ভার শুধু আপনাকে দেখে আর একটা signed URL দেয়। অডিও আসে CDN থেকে চাঙ্ক আকারে। সিগন্যাল কমলে কম বিটরেট বাফারকে শুকিয়ে যেতে দেয় না। গতি আর বাফারের মাপ উদাহরণ সংখ্যা।",
  },
};
