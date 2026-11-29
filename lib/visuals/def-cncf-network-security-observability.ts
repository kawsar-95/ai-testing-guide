import type { VisualDef } from "./defs.ts";

/** The text of the permissive-to-mTLS-only visual. */
export const DEF: VisualDef = {
  id: "cncf-network-security-observability",
  title: { en: "From permissive to mTLS only", bn: "পারমিসিভ থেকে শুধু mTLS-এ" },
  promise: {
    en: "Move a mesh from permissive to mTLS only and watch the plaintext caller get refused.",
    bn: "একটা মেশকে পারমিসিভ থেকে শুধু mTLS-এ নিন আর দেখুন প্লেইনটেক্সট কলার প্রত্যাখ্যাত হয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Sidecars wrap services", bn: "সাইডকার ঘিরে রাখে" },
      body: {
        en: "In sidecar mode an Envoy proxy runs beside each service and handles its network traffic. The legacy caller has no sidecar. Example numbers: 2 sidecars.",
        bn: "sidecar mode-এ প্রতিটা সার্ভিসের পাশে একটা Envoy প্রক্সি চলে আর তার নেটওয়ার্ক ট্রাফিক সামলায়। লেগাসি কলারের সাইডকার নেই। উদাহরণ সংখ্যা: 2টা সাইডকার।",
      },
      changed: [
        { kind: "add", text: { en: "Envoy sidecar on two services", bn: "দুই সার্ভিসে Envoy সাইডকার" } },
        { kind: "add", text: { en: "Legacy caller: no sidecar", bn: "লেগাসি কলার: সাইডকার নেই" } },
      ],
    },
    {
      title: { en: "Istiod issues certificates", bn: "Istiod সার্টিফিকেট দেয়" },
      body: {
        en: "Istiod acts as a Certificate Authority. It generates certificates so the sidecars can talk over mutual TLS. Each sidecar gets one.",
        bn: "Istiod একটা সার্টিফিকেট অথরিটির (CA) মতো কাজ করে। সে সার্টিফিকেট বানায়, যাতে সাইডকারগুলো mutual TLS-এ কথা বলতে পারে। প্রতিটা সাইডকার একটা করে পায়।",
      },
      changed: [{ kind: "add", text: { en: "A certificate for each sidecar", bn: "প্রতি সাইডকারে একটা সার্টিফিকেট" } }],
    },
    {
      title: { en: "Mesh calls use mTLS", bn: "মেশের কল mTLS চালায়" },
      body: {
        en: "The client's Envoy starts a mutual TLS handshake with the server's Envoy. The server's Envoy authorizes the request. Example numbers: 3 calls.",
        bn: "ক্লায়েন্টের Envoy সার্ভারের Envoy-র সঙ্গে mutual TLS হ্যান্ডশেক শুরু করে। সার্ভারের Envoy অনুরোধ অনুমোদন করে। উদাহরণ সংখ্যা: 3টা কল।",
      },
      changed: [{ kind: "add", text: { en: "Encrypted link, 3 example calls", bn: "এনক্রিপ্টেড লিংক, 3টা কল" } }],
    },
    {
      title: { en: "Permissive accepts both", bn: "পারমিসিভ দুটোই নেয়" },
      body: {
        en: "Permissive mode accepts plaintext and mutual TLS at the same time. The legacy caller still works while clients move over. Example numbers: 1 plaintext call.",
        bn: "permissive mode একই সময়ে plaintext আর mutual TLS দুটোই নেয়। ক্লায়েন্টরা সরে আসার সময় লেগাসি কলার তাই কাজ করে। উদাহরণ সংখ্যা: 1টা plaintext কল।",
      },
      changed: [{ kind: "add", text: { en: "Legacy plaintext call accepted", bn: "লেগাসি plaintext কল গৃহীত" } }],
    },
    {
      title: { en: "Switch to mTLS only", bn: "শুধু mTLS-এ বদলান" },
      body: {
        en: "Once the clients are ready, the operator sets the server to mutual TLS only mode. Use the switch to try both modes. No call has run yet.",
        bn: "ক্লায়েন্ট তৈরি হলে অপারেটর সার্ভারকে শুধু mutual TLS মোডে সাজান। সুইচ দিয়ে দুই মোডই দেখুন। এখনো কোনো কল চলেনি।",
      },
      changed: [{ kind: "change", text: { en: "Server mode: mTLS only", bn: "সার্ভার মোড: শুধু mTLS" } }],
    },
    {
      title: { en: "Plaintext call refused", bn: "প্লেইনটেক্সট কল প্রত্যাখ্যাত" },
      body: {
        en: "In mTLS only mode the server takes only mutual TLS, so the legacy plaintext call is refused. Mesh calls stay green. Switch back to permissive to compare.",
        bn: "শুধু mTLS মোডে সার্ভার কেবল mutual TLS নেয়, তাই লেগাসি plaintext কল প্রত্যাখ্যাত হয়। মেশের কল সবুজই থাকে। তুলনা করতে permissive-এ ফিরুন।",
      },
      changed: [
        { kind: "change", text: { en: "Legacy call turns red: refused", bn: "লেগাসি কল লাল: প্রত্যাখ্যাত" } },
        { kind: "change", text: { en: "Mesh calls stay encrypted", bn: "মেশের কল এনক্রিপ্টেডই থাকে" } },
      ],
    },
    {
      title: { en: "Deny beats allow", bn: "ডিনাই অ্যালাউকে হারায়" },
      body: {
        en: "Authorization policies are checked in layers: CUSTOM, then DENY, then ALLOW. A deny policy takes precedence over an allow policy.",
        bn: "authorization policy স্তরে স্তরে যাচাই হয়: CUSTOM, তারপর DENY, তারপর ALLOW। deny policy allow policy-র ওপর অগ্রাধিকার পায়।",
      },
      changed: [{ kind: "add", text: { en: "Check order: CUSTOM, DENY, ALLOW", bn: "যাচাইয়ের ক্রম: CUSTOM, DENY, ALLOW" } }],
    },
  ],
  learn: [
    { text: { en: "What the sidecars and Istiod do", bn: "সাইডকার আর Istiod কী করে" }, step: 1 },
    { text: { en: "How a mesh call uses mutual TLS", bn: "মেশের কল কীভাবে mutual TLS চালায়" }, step: 2 },
    { text: { en: "Why permissive mode helps onboarding", bn: "permissive mode কেন ওঠার কাজ সহজ করে" }, step: 3 },
    { text: { en: "What mTLS only does to plaintext", bn: "শুধু mTLS plaintext-এর সঙ্গে কী করে" }, step: 5 },
    { text: { en: "The order CUSTOM, DENY, ALLOW", bn: "CUSTOM, DENY, ALLOW-এর ক্রম" }, step: 6 },
  ],
  recap: {
    en: "Permissive accepts plaintext and mutual TLS. mTLS only accepts mutual TLS, so the legacy caller is refused. Call counts are example numbers.",
    bn: "permissive plaintext আর mutual TLS দুটোই নেয়। শুধু mTLS কেবল mutual TLS নেয়, তাই লেগাসি কলার প্রত্যাখ্যাত হয়। কলের সংখ্যাগুলো উদাহরণ।",
  },
};
