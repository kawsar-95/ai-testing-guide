import type { VisualDef } from "./defs.ts";

/** The text of the "from your post to a stranger's feed" Bluesky visual. The number of likers is an example. */
export const DEF: VisualDef = {
  id: "bluesky-post-to-screen",
  title: { en: "From your post to a stranger's feed", bn: "আপনার পোস্ট থেকে অচেনা কারও ফিড পর্যন্ত" },
  promise: {
    en: "Follow a post from your own repository, through the crawler stream, to the index server. Then see the like count appear as a calculation.",
    bn: "আপনার নিজের রিপজিটরি থেকে ক্রলার স্ট্রিম হয়ে ইনডেক্স সার্ভার পর্যন্ত একটা পোস্ট অনুসরণ করুন। তারপর দেখুন লাইকের সংখ্যা একটা হিসাব হয়ে আসে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Post saved in your repo", bn: "পোস্ট আপনার রিপোতে সেভ" },
      body: {
        en: "You write a post. Your data server (PDS) saves it in your repository, the collection of all data that you publish. Many repositories sit on one PDS.",
        bn: "আপনি একটা পোস্ট লেখেন। আপনার ডেটা সার্ভার (PDS) সেটা আপনার রিপজিটরিতে সেভ করে। রিপজিটরি হলো আপনার প্রকাশ করা সব ডেটার সংগ্রহ। একটা PDS-এ অনেক রিপজিটরি থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Post in your repository", bn: "আপনার রিপজিটরিতে পোস্ট" } }],
    },
    {
      title: { en: "Relay joins many PDS", bn: "Relay অনেক PDS জোড়ে" },
      body: {
        en: "The crawler, called a Relay, collects changes from all data servers. Each PDS pushes new posts and likes in real time over websockets.",
        bn: "ক্রলার, যাকে Relay বলে, সব ডেটা সার্ভার থেকে পরিবর্তন সংগ্রহ করে। প্রতিটি PDS নতুন পোস্ট ও লাইক websocket দিয়ে সঙ্গে সঙ্গে পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "Relay, fed by websockets", bn: "Relay, websocket থেকে খবর পায়" } }],
    },
    {
      title: { en: "One stream out", bn: "একটাই স্ট্রিম বেরোয়" },
      body: {
        en: "The Relay does not index anything. It only forwards the changes of all data servers as one stream.",
        bn: "Relay কিছুই ইনডেক্স করে না। সে শুধু সব ডেটা সার্ভারের পরিবর্তন একটাই স্ট্রিম হিসেবে এগিয়ে দেয়।",
      },
      changed: [{ kind: "add", text: { en: "One stream to the AppView", bn: "AppView-তে একটাই স্ট্রিম" } }],
    },
    {
      title: { en: "AppView reads the stream", bn: "AppView স্ট্রিম পড়ে" },
      body: {
        en: "The index server, called an AppView, reads the stream. It turns raw changes into a form the app can show. This is derived data.",
        bn: "ইনডেক্স সার্ভার, যাকে AppView বলে, স্ট্রিম পড়ে। সে কাঁচা পরিবর্তনকে অ্যাপে দেখানোর মতো রূপ দেয়। এটা derived data।",
      },
      changed: [{ kind: "add", text: { en: "AppView builds derived data", bn: "AppView derived data বানায়" } }],
    },
    {
      title: { en: "Like lives in liker's repo", bn: "লাইক থাকে লাইকারের রিপোতে" },
      body: {
        en: "Someone likes your post. Bluesky saves the like only in the repository of the person who liked. Use the slider to change the number of likers (example numbers).",
        bn: "কেউ আপনার পোস্টে লাইক দেয়। Bluesky লাইকটা শুধু যে লাইক দিয়েছে তার নিজের রিপজিটরিতে সেভ করে। স্লাইডার দিয়ে লাইকারের সংখ্যা বদলান (নমুনা সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "Like records in liker repos", bn: "লাইকারদের রিপোতে লাইক রেকর্ড" } }],
    },
    {
      title: { en: "AppView counts likes", bn: "AppView লাইক গোনে" },
      body: {
        en: "The like records travel through the Relay as changes. The AppView adds them up. No repository stores the total.",
        bn: "লাইক রেকর্ডগুলো পরিবর্তন হয়ে Relay দিয়ে যায়। AppView সেগুলো যোগ করে। কোনো রিপজিটরিতে মোট সংখ্যা থাকে না।",
      },
      changed: [{ kind: "add", text: { en: "AppView adds up the likes", bn: "AppView লাইক যোগ করে" } }, { kind: "change", text: { en: "Total stored: nowhere", bn: "মোট সংখ্যা কোথাও সেভ নেই" } }],
    },
    {
      title: { en: "Feed shows post + count", bn: "ফিডে পোস্ট ও সংখ্যা" },
      body: {
        en: "The index server fills in the post and the count for the feed. A like count on screen is a calculation, not a stored fact.",
        bn: "ইনডেক্স সার্ভার ফিডের জন্য পোস্ট ও সংখ্যা বসিয়ে দেয়। স্ক্রিনের লাইকের সংখ্যা একটা হিসাব, সেভ করা তথ্য নয়।",
      },
      changed: [{ kind: "add", text: { en: "Feed card with the count", bn: "সংখ্যাসহ ফিড কার্ড" } }],
    },
    {
      title: { en: "Handle changes, DID stays", bn: "হ্যান্ডল বদলায়, DID থাকে" },
      body: {
        en: "Posts are stored under the DID, which never changes. A new handle (example name) does not break old posts.",
        bn: "পোস্ট থাকে DID-এর অধীনে, যা কখনো বদলায় না। নতুন হ্যান্ডল (নমুনা নাম) পুরোনো পোস্ট নষ্ট করে না।",
      },
      changed: [{ kind: "change", text: { en: "Handle changes, DID same", bn: "হ্যান্ডল নতুন, DID একই" } }],
    },
  ],
  learn: [
    { text: { en: "Where a post is saved: your own repository", bn: "পোস্ট কোথায় থাকে: আপনার নিজের রিপজিটরিতে" }, step: 0 },
    { text: { en: "What the Relay does: one stream, no index", bn: "Relay কী করে: একটাই স্ট্রিম, ইনডেক্স নয়" }, step: 2 },
    { text: { en: "Why a like is saved in the liker's repo", bn: "লাইক কেন লাইকারের রিপোতে থাকে" }, step: 4 },
    { text: { en: "Why the like count is a calculation", bn: "লাইকের সংখ্যা কেন একটা হিসাব" }, step: 5 },
    { text: { en: "Why a new handle keeps old posts", bn: "নতুন হ্যান্ডলেও পুরোনো পোস্ট কেন থাকে" }, step: 7 },
  ],
  recap: {
    en: "Your post sits in your repository. The Relay joins all changes into one stream, and the AppView reads it. Each like sits in the liker's repo, so the count is a calculation. The number of likers is an example.",
    bn: "আপনার পোস্ট আপনার রিপজিটরিতে থাকে। Relay সব পরিবর্তন জুড়ে একটাই স্ট্রিম বানায়, আর AppView সেটা পড়ে। প্রতিটি লাইক লাইকারের রিপোতে থাকে, তাই সংখ্যাটা একটা হিসাব। লাইকারের সংখ্যা নমুনা।",
  },
};
