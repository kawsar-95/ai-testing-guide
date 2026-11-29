import type { VisualDef } from "./defs.ts";

/** The text of the object-storage visual. The 6 page loads and the 300 s expiry are example numbers. */
export const DEF: VisualDef = {
  id: "object-storage",
  title: { en: "Where does the uploaded file live?", bn: "আপলোড করা ফাইল কোথায় থাকে?" },
  promise: {
    en: "Upload on Server 1, read on Server 2: the file is lost on a local disk and found in a bucket.",
    bn: "Server 1-এ আপলোড, Server 2-এ পড়া: লোকাল ডিস্কে ফাইল হারায়, বাকেটে পাওয়া যায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Upload hits Server 1", bn: "আপলোড যায় Server 1-এ" },
      body: {
        en: "A student uploads a profile image to the LMS. The request goes to App Server 1.",
        bn: "একজন student LMS-এ একটা profile image আপলোড করে। অনুরোধটা যায় App Server 1-এ।",
      },
      changed: [{ kind: "add", text: { en: "Upload of profiles/42.jpg", bn: "আপলোড: profiles/42.jpg" } }],
    },
    {
      title: { en: "Where the bytes go", bn: "বাইট কোথায় যায়" },
      body: {
        en: "On a local disk, only Server 1 has the file. In a bucket, every server can reach it. Use the switch to try both.",
        bn: "লোকাল ডিস্কে ফাইল শুধু Server 1-এর কাছে থাকে। বাকেটে থাকলে সব সার্ভার তা পায়। সুইচ দিয়ে দুটোই দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "File on disk or in a bucket", bn: "ফাইল ডিস্কে বা বাকেটে" } }, { kind: "add", text: { en: "Key: profiles/42.jpg", bn: "কী: profiles/42.jpg" } }],
    },
    {
      title: { en: "Key in the database", bn: "ডাটাবেসে key" },
      body: {
        en: "With a bucket, the app saves only the key and the metadata in the database. The bytes stay in the bucket.",
        bn: "বাকেট থাকলে অ্যাপ ডাটাবেসে শুধু key আর metadata রাখে। বাইট থাকে বাকেটে।",
      },
      changed: [{ kind: "add", text: { en: "Database row: key + metadata", bn: "ডাটাবেস row: key + metadata" } }],
    },
    {
      title: { en: "Next request: Server 2", bn: "পরের অনুরোধ: Server 2" },
      body: {
        en: "The next request shows the profile page. It goes to App Server 2, not to Server 1.",
        bn: "পরের অনুরোধ profile page দেখায়। সেটা যায় App Server 2-এ, Server 1-এ নয়।",
      },
      changed: [{ kind: "add", text: { en: "Request to App Server 2", bn: "App Server 2-এ অনুরোধ" } }],
    },
    {
      title: { en: "Server 2 looks", bn: "Server 2 খোঁজে" },
      body: {
        en: "Local disk: Server 2 cannot find the image, and the student sees a broken image. Bucket: it reads the key from the database and loads the same image.",
        bn: "লোকাল ডিস্কে Server 2 ছবিটা পায় না, student ভাঙা ছবি দেখে। বাকেটে সে ডাটাবেস থেকে key পড়ে একই ছবি আনে।",
      },
      changed: [{ kind: "change", text: { en: "Local: broken image", bn: "লোকাল: ভাঙা ছবি" } }, { kind: "change", text: { en: "Bucket: same image loads", bn: "বাকেট: একই ছবি আসে" } }],
    },
    {
      title: { en: "Count the page loads", bn: "পেজ লোড গুনুন" },
      body: {
        en: "Load the page 6 times (example). The servers answer in turn. With a local disk, 1 of 2 servers has the file, so 3 of 6 loads work. With a bucket, all 6 work.",
        bn: "পেজ ৬ বার লোড করুন (উদাহরণ)। সার্ভারগুলো পালা করে উত্তর দেয়। লোকাল ডিস্কে 2টার মধ্যে 1টায় ফাইল আছে, তাই 6টার 3টা কাজ করে। বাকেটে সব 6টা কাজ করে।",
      },
      changed: [{ kind: "add", text: { en: "6 loads, example numbers", bn: "6টা লোড, উদাহরণ সংখ্যা" } }, { kind: "change", text: { en: "Local 50%, bucket 100%", bn: "লোকাল 50%, বাকেট 100%" } }],
    },
    {
      title: { en: "A presigned link", bn: "প্রিসাইনড লিঙ্ক" },
      body: {
        en: "A presigned URL gives time-limited access to one object. It works until its expiry time. Here it is 300 s (example number).",
        bn: "একটা presigned URL একটা object-এ সীমিত সময়ের access দেয়। মেয়াদ শেষ না হওয়া পর্যন্ত তা কাজ করে। এখানে 300 s (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "Presigned URL, 300 s example", bn: "Presigned URL, 300 s উদাহরণ" } }],
    },
    {
      title: { en: "The link expires", bn: "লিঙ্কের মেয়াদ শেষ" },
      body: {
        en: "After the expiry time, the same link must fail. This is a test a tester can run: wait, then open it again.",
        bn: "মেয়াদ শেষ হলে একই লিঙ্ক অবশ্যই ব্যর্থ হবে। টেস্টার এটা যাচাই করতে পারে: অপেক্ষা করুন, তারপর আবার খুলুন।",
      },
      changed: [{ kind: "change", text: { en: "Link life left: 0 s", bn: "লিঙ্কের বাকি সময়: 0 s" } }],
    },
  ],
  learn: [
    { text: { en: "Why a local disk breaks on many servers", bn: "অনেক সার্ভারে লোকাল ডিস্ক কেন ভাঙে" }, step: 4 },
    { text: { en: "What a bucket and a key are", bn: "বাকেট আর key কী" }, step: 1 },
    { text: { en: "What the database keeps", bn: "ডাটাবেস কী রাখে" }, step: 2 },
    { text: { en: "What a presigned link does", bn: "presigned লিঙ্ক কী করে" }, step: 6 },
  ],
  recap: {
    en: "A file on one server's disk is missing on the other server. A bucket gives every server the same file, and the database keeps only the key. The 6 loads and the 300 s are example numbers.",
    bn: "এক সার্ভারের ডিস্কের ফাইল অন্য সার্ভারে থাকে না। বাকেট সব সার্ভারকে একই ফাইল দেয়, আর ডাটাবেস রাখে শুধু key। 6টা লোড আর 300 s উদাহরণ সংখ্যা।",
  },
};
