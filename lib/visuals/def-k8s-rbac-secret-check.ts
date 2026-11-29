import type { VisualDef } from "./defs.ts";

/** The text of the RBAC and Secret visual. Names and answers are from the page's practice run. */
export const DEF: VisualDef = {
  id: "k8s-rbac-secret-check",
  title: { en: "Who may do what, and what Secrets hide", bn: "কে কী করতে পারে, আর Secret কী লুকায়" },
  promise: {
    en: "Ask “can this identity do this?” and see that base64 is not encryption.",
    bn: "জিজ্ঞেস করুন “এই identity কি এটা করতে পারে?” আর দেখুন base64 মানে এনক্রিপশন নয়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A Role lists verbs", bn: "Role ক্রিয়ার তালিকা দেয়" },
      body: {
        en: "A Role holds rules, and a Role always sets permissions inside one namespace. The Role pod-reader in sec-lab has one rule: get, list and watch on pods.",
        bn: "Role-এ নিয়ম থাকে, আর Role সবসময় একটা namespace-এর ভেতরের অনুমতি ঠিক করে। sec-lab-এর pod-reader Role-এর একটা নিয়ম: pods-এ get, list ও watch।",
      },
      changed: [{ kind: "add", text: { en: "Role pod-reader in sec-lab", bn: "sec-lab-এ Role pod-reader" } }, { kind: "add", text: { en: "Rule: get, list, watch pods", bn: "নিয়ম: pods-এ get, list, watch" } }],
    },
    {
      title: { en: "Bind it to tester", bn: "tester-এর সাথে বাঁধুন" },
      body: {
        en: "A role binding grants the permissions of a Role to a subject, here the service account tester. The RoleBinding tester-reads-pods works only in sec-lab.",
        bn: "role binding একটা Role-এর অনুমতি একজন subject-কে দেয়, এখানে service account tester-কে। RoleBinding tester-reads-pods শুধু sec-lab-এ কাজ করে।",
      },
      changed: [{ kind: "add", text: { en: "RoleBinding to sec-lab:tester", bn: "sec-lab:tester-এ RoleBinding" } }],
    },
    {
      title: { en: "Ask can-i", bn: "can-i জিজ্ঞেস করুন" },
      body: {
        en: "kubectl auth can-i asks the API whether an action is allowed, as another identity (--as). Pick one of the four questions of the page with the buttons.",
        bn: "kubectl auth can-i API-কে জিজ্ঞেস করে একটা কাজ অনুমোদিত কি না, অন্য identity হিসেবে (--as)। বোতাম দিয়ে পাতার চারটা প্রশ্নের একটা বেছে নিন।",
      },
      changed: [{ kind: "add", text: { en: "A question from tester", bn: "tester-এর একটা প্রশ্ন" } }, { kind: "change", text: { en: "Pick the question below", bn: "নিচে প্রশ্ন বেছে নিন" } }],
    },
    {
      title: { en: "Look for a rule", bn: "একটা নিয়ম খুঁজুন" },
      body: {
        en: "The API looks for a rule that matches the verb, the resource and the namespace. Only list pods in sec-lab matches the one rule. The other three questions match 0 rules.",
        bn: "API এমন নিয়ম খোঁজে যা verb, resource আর namespace-এর সাথে মেলে। শুধু sec-lab-এ list pods সেই একটা নিয়মের সাথে মেলে। বাকি তিন প্রশ্নে মেলে 0টা নিয়ম।",
      },
      changed: [{ kind: "add", text: { en: "Rules matching: 1 or 0", bn: "মিলে যাওয়া নিয়ম: 1 বা 0" } }],
    },
    {
      title: { en: "No rule, no", bn: "নিয়ম নেই, তাই no" },
      body: {
        en: "Permissions are purely additive: there are no deny rules. With one matching rule the answer is yes. With none, the answer is no, and the API says Forbidden.",
        bn: "অনুমতি শুধু যোগ হয়: কোনো deny নিয়ম নেই। একটা নিয়ম মিললে উত্তর yes। একটাও না মিললে উত্তর no, আর API বলে Forbidden।",
      },
      changed: [{ kind: "add", text: { en: "Answer: yes (exit 0) or no (exit 1)", bn: "উত্তর: yes (exit 0) বা no (exit 1)" } }, { kind: "change", text: { en: "No deny rule is needed", bn: "deny নিয়মের দরকার নেই" } }],
    },
    {
      title: { en: "A Secret in base64", bn: "base64-এ একটা Secret" },
      body: {
        en: "The Secret db-creds holds a password. The API prints the value as bm90LWEtcmVhbC1wYXNzd29yZA==. The values in the data field have to be base64 strings.",
        bn: "Secret db-creds-এ একটা পাসওয়ার্ড আছে। API মানটা ছাপে bm90LWEtcmVhbC1wYXNzd29yZA== হিসেবে। data field-এর মান base64 string হতে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Secret db-creds", bn: "নতুন: Secret db-creds" } }, { kind: "add", text: { en: "Value shown as base64", bn: "মান base64-এ দেখায়" } }],
    },
    {
      title: { en: "Decode in one step", bn: "এক ধাপে ডিকোড" },
      body: {
        en: "base64 -d turns the printed value back into not-a-real-password. One command. Base64 only obscures the value, it gives no useful confidentiality.",
        bn: "base64 -d ছাপা মানটাকে আবার not-a-real-password করে দেয়। একটাই কমান্ড। base64 শুধু মান আড়াল করে, কোনো কার্যকর গোপনীয়তা দেয় না।",
      },
      changed: [{ kind: "add", text: { en: "Plain: not-a-real-password", bn: "সাধারণ লেখা: not-a-real-password" } }, { kind: "change", text: { en: "1 command to decode", bn: "ডিকোডে 1টা কমান্ড" } }],
    },
    {
      title: { en: "Clear text in etcd", bn: "etcd-তে খোলা লেখা" },
      body: {
        en: "Reading the Secret from etcd showed not-a-real-password in clear text. The value had no k8s:enc:aescbc:v1: prefix, so encryption at rest was off, which is the default.",
        bn: "etcd থেকে Secret পড়ে not-a-real-password খোলা লেখায় পাওয়া গেল। মানে k8s:enc:aescbc:v1: prefix ছিল না, তাই at-rest এনক্রিপশন বন্ধ ছিল, যা ডিফল্ট।",
      },
      changed: [{ kind: "add", text: { en: "Stored in etcd as clear text", bn: "etcd-তে খোলা লেখা হিসেবে" } }, { kind: "change", text: { en: "No k8s:enc prefix: not encrypted", bn: "k8s:enc prefix নেই: এনক্রিপ্ট নয়" } }],
    },
  ],
  learn: [
    { text: { en: "A Role sets permissions in one namespace", bn: "Role একটা namespace-এ অনুমতি দেয়" }, step: 0 },
    { text: { en: "A RoleBinding gives a Role to a subject", bn: "RoleBinding একটা Role কোনো subject-কে দেয়" }, step: 1 },
    { text: { en: "No matching rule means no: there are no deny rules", bn: "নিয়ম না মিললে no: deny নিয়ম নেই" }, step: 4 },
    { text: { en: "base64 is encoding, not encryption", bn: "base64 এনকোডিং, এনক্রিপশন নয়" }, step: 6 },
    { text: { en: "Without the k8s:enc prefix, etcd holds clear text", bn: "k8s:enc prefix না থাকলে etcd-তে খোলা লেখা থাকে" }, step: 7 },
  ],
  recap: {
    en: "tester may list pods in sec-lab and nothing else: 1 matching rule gives yes, 0 give no. A Secret is only base64: one command decodes it, and without encryption at rest etcd holds it in clear text.",
    bn: "tester শুধু sec-lab-এ pods দেখতে পারে, আর কিছু নয়: 1টা নিয়ম মিললে yes, 0টা মিললে no। Secret শুধু base64: এক কমান্ডে ডিকোড হয়, আর at-rest এনক্রিপশন ছাড়া etcd-তে খোলা লেখা থাকে।",
  },
};
