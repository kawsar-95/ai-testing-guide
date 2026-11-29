import type { VisualDef } from "./defs.ts";

/** The text of the AWS identity visual. */
export const DEF: VisualDef = {
  id: "aws-identity-security",
  title: { en: "How AWS decides a request", bn: "AWS কীভাবে একটা অনুরোধের সিদ্ধান্ত নেয়" },
  promise: {
    en: "Send Carlos's request through the policy checks and see why one explicit Deny beats any Allow.",
    bn: "Carlos-এর অনুরোধ পলিসি যাচাইয়ের ভেতর দিয়ে পাঠান আর দেখুন কেন একটা স্পষ্ট Deny যেকোনো Allow-কে হারায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Denied by default", bn: "ডিফল্টে আটকানো" },
      body: {
        en: "Carlos saves a file in an S3 bucket. By default, all requests are implicitly denied. A request must be explicitly allowed by a policy to go through.",
        bn: "Carlos একটা S3 বাকেটে ফাইল সেভ করে। ডিফল্টে সব অনুরোধ implicitly denied। কোনো পলিসি স্পষ্টভাবে অনুমতি দিলে তবেই অনুরোধ পার হয়।",
      },
      changed: [{ kind: "add", text: { en: "Request starts as denied", bn: "অনুরোধ শুরুতে আটকানো" } }],
    },
    {
      title: { en: "Look for a Deny", bn: "Deny খুঁজুন" },
      body: {
        en: "AWS first looks in all applicable policies for a Deny statement that applies to the request. This is an explicit deny. DenyS3Logs denies any S3 bucket with log in its name. Pick a bucket.",
        bn: "AWS আগে সব প্রযোজ্য পলিসিতে এমন একটা Deny statement খোঁজে, যা অনুরোধের ওপর প্রযোজ্য। একে বলে explicit deny। DenyS3Logs নামে log থাকা S3 বাকেট আটকায়। একটা বাকেট বেছে নিন।",
      },
      changed: [
        { kind: "add", text: { en: "Deny check, with its matches", bn: "Deny যাচাই, মিলসহ" } },
        { kind: "change", text: { en: "Logs bucket: DenyS3Logs matches", bn: "লগ বাকেটে DenyS3Logs মেলে" } },
      ],
    },
    {
      title: { en: "Look for an Allow", bn: "Allow খুঁজুন" },
      body: {
        en: "With no explicit deny, the evaluation continues. AWS looks for at least one Allow. In Carlos's own bucket, the identity policy and the bucket policy both allow. Another bucket has no Allow.",
        bn: "কোনো explicit deny না থাকলে evaluation এগিয়ে চলে। AWS অন্তত একটা Allow খোঁজে। Carlos-এর নিজের বাকেটে identity পলিসি আর বাকেট পলিসি দুটোই Allow দেয়। অন্য বাকেটে কোনো Allow নেই।",
      },
      changed: [
        { kind: "add", text: { en: "Allow check, with its matches", bn: "Allow যাচাই, মিলসহ" } },
        { kind: "change", text: { en: "Deny found: Allow never reached", bn: "Deny পেলে Allow পর্যন্ত যায় না" } },
      ],
    },
    {
      title: { en: "The decision", bn: "সিদ্ধান্ত" },
      body: {
        en: "One explicit deny gives Deny. No Deny and one Allow gives Allow. Neither gives an implicit deny, the default. Own bucket: Allow. Logs bucket: Deny. Another bucket: implicit deny.",
        bn: "একটা explicit deny মানে Deny। Deny নেই আর একটা Allow আছে মানে Allow। কোনোটাই না থাকলে implicit deny, যা ডিফল্ট। নিজের বাকেট: Allow। লগ বাকেট: Deny। অন্য বাকেট: implicit deny।",
      },
      changed: [{ kind: "add", text: { en: "Final result on the bucket", bn: "বাকেটে চূড়ান্ত ফলাফল" } }],
    },
    {
      title: { en: "One Deny beats Allow", bn: "একটা Deny-ই জেতে" },
      body: {
        en: "In the tutorial's model, the bucket policy of Carlos's own bucket gets a Deny statement, DenyCarlos. The two Allows stay, yet an explicit deny overrides an explicit allow. The result flips to Deny.",
        bn: "টিউটোরিয়ালের মডেলে Carlos-এর নিজের বাকেটের বাকেট পলিসিতে DenyCarlos নামে একটা Deny statement যোগ হয়। দুটো Allow থাকে, তবু explicit deny explicit allow-কে বাতিল করে। ফল হয় Deny।",
      },
      changed: [
        { kind: "add", text: { en: "Deny in the bucket policy", bn: "বাকেট পলিসিতে Deny" } },
        { kind: "change", text: { en: "Own bucket: Allow becomes Deny", bn: "নিজের বাকেট: Allow থেকে Deny" } },
      ],
    },
    {
      title: { en: "Test in the simulator", bn: "সিমুলেটরে পরীক্ষা" },
      body: {
        en: "The IAM policy simulator tests policies without sending a real request to any AWS service. Its results can differ from your live environment, so check your policies live after testing.",
        bn: "IAM policy simulator কোনো AWS সার্ভিসে আসল অনুরোধ না পাঠিয়েই পলিসি পরীক্ষা করে। তার ফল আপনার live environment থেকে আলাদা হতে পারে, তাই পরীক্ষার পর live যাচাই করুন।",
      },
      changed: [{ kind: "add", text: { en: "Simulator: no real request sent", bn: "সিমুলেটর: আসল অনুরোধ নেই" } }],
    },
  ],
  learn: [
    { text: { en: "Every request starts as denied", bn: "প্রতিটা অনুরোধ আটকানো অবস্থায় শুরু হয়" }, step: 0 },
    { text: { en: "AWS looks for an explicit Deny first", bn: "AWS আগে একটা explicit Deny খোঁজে" }, step: 1 },
    { text: { en: "Without any Allow, the default is deny", bn: "কোনো Allow না থাকলে ডিফল্ট হলো আটকানো" }, step: 3 },
    { text: { en: "An explicit Deny beats any Allow", bn: "একটা explicit Deny যেকোনো Allow-কে হারায়" }, step: 4 },
    { text: { en: "The simulator tests without a real request", bn: "সিমুলেটর আসল অনুরোধ ছাড়াই পরীক্ষা করে" }, step: 5 },
  ],
  recap: {
    en: "Deny first, then Allow, else the default deny. One explicit Deny wins over any number of Allows. The simulator can check this, and your live environment is the final check.",
    bn: "আগে Deny, তারপর Allow, না হলে ডিফল্ট আটকানো। একটা explicit Deny যত Allow থাকুক তাদের হারায়। সিমুলেটর এটা যাচাই করতে পারে, আর আপনার live environment-ই শেষ যাচাই।",
  },
};
