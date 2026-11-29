import type { VisualDef } from "./defs.ts";

/** The text of the Kubernetes Service and PVC visual. */
export const DEF: VisualDef = {
  id: "k8s-service-and-pvc",
  title: { en: "A Service finds Pods, a PVC finds a PV", bn: "Service পড খোঁজে, PVC ভলিউম খোঁজে" },
  promise: {
    en: "See a Service pick Pods by label, then a claim bind to a volume. Try a typo in the selector.",
    bn: "দেখুন Service লেবেল দিয়ে পড বাছে, তারপর একটা ক্লেম ভলিউমের সাথে বাঁধা পড়ে। সিলেক্টরে টাইপো করে দেখুন।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Service gets cluster IP", bn: "Service পায় cluster IP" },
      body: {
        en: "Pods come and go, so a client needs one steady address. Kubernetes gives the Service a cluster IP. In the page's run it was 10.96.62.252.",
        bn: "পড আসে আর যায়, তাই ক্লায়েন্টের দরকার একটা স্থির ঠিকানা। Kubernetes Service-কে একটা cluster IP দেয়। পেজের রানে সেটা ছিল 10.96.62.252।",
      },
      changed: [{ kind: "add", text: { en: "Cluster IP 10.96.62.252", bn: "ক্লাস্টার IP 10.96.62.252" } }],
    },
    {
      title: { en: "Selector matches Pods", bn: "সিলেক্টর পড মেলায়" },
      body: {
        en: "The Service has a selector, app=web. Its controller scans for Pods with that label. Three Pods match here (example numbers: the page's run had two).",
        bn: "Service-এর একটা সিলেক্টর আছে, app=web। তার কন্ট্রোলার ওই লেবেলের পড খোঁজে। এখানে তিনটা পড মেলে (নমুনা সংখ্যা: পেজের রানে দুটো ছিল)।",
      },
      changed: [{ kind: "add", text: { en: "Selector app=web", bn: "সিলেক্টর app=web" } }, { kind: "add", text: { en: "3 Pods match", bn: "৩টা পড মেলে" } }],
    },
    {
      title: { en: "EndpointSlice lists IPs", bn: "EndpointSlice IP তালিকা করে" },
      body: {
        en: "The controller updates the EndpointSlices of the Service. They track the IP addresses of the Pods. The page's run listed 10.244.0.32 and 10.244.0.33.",
        bn: "কন্ট্রোলার Service-এর EndpointSlice আপডেট করে। সেগুলো পডগুলোর IP ঠিকানা ধরে রাখে। পেজের রানে ছিল 10.244.0.32 আর 10.244.0.33।",
      },
      changed: [{ kind: "add", text: { en: "EndpointSlice with 3 IPs", bn: "৩টা IP-সহ EndpointSlice" } }],
    },
    {
      title: { en: "Traffic reaches Pods", bn: "ট্রাফিক পডে পৌঁছায়" },
      body: {
        en: "kube-proxy watches the Services and EndpointSlices. It captures traffic to the cluster IP and redirects it to one of the endpoints.",
        bn: "kube-proxy Service আর EndpointSlice দেখে। সে cluster IP-র ট্রাফিক ধরে আর একটা এন্ডপয়েন্টে পাঠায়।",
      },
      changed: [{ kind: "add", text: { en: "kube-proxy sends to an endpoint", bn: "kube-proxy এন্ডপয়েন্টে পাঠায়" } }],
    },
    {
      title: { en: "Typo leaves no endpoints", bn: "টাইপোতে এন্ডপয়েন্ট থাকে না" },
      body: {
        en: "In the run, the selector app=wbe (a typo) matched no Pod. The Service had a cluster IP, but its EndpointSlice was empty and the request was refused.",
        bn: "রানে সিলেক্টর app=wbe (টাইপো) কোনো পডের সাথে মেলেনি। Service-এর cluster IP ছিল, কিন্তু EndpointSlice ফাঁকা ছিল আর অনুরোধ প্রত্যাখ্যাত হয়েছে।",
      },
      changed: [{ kind: "change", text: { en: "Selector app=wbe: 0 endpoints", bn: "সিলেক্টর app=wbe: ০ এন্ডপয়েন্ট" } }, { kind: "add", text: { en: "Request refused", bn: "অনুরোধ প্রত্যাখ্যাত" } }],
    },
    {
      title: { en: "PVC asks for storage", bn: "PVC স্টোরেজ চায়" },
      body: {
        en: "A PVC is a user's request for storage: 100Mi, ReadWriteOnce. It names no class, so the default StorageClass standard applies. With WaitForFirstConsumer it stays Pending until a Pod uses it.",
        bn: "PVC হলো ব্যবহারকারীর স্টোরেজের অনুরোধ: 100Mi, ReadWriteOnce। কোনো ক্লাস দেওয়া নেই, তাই ডিফল্ট StorageClass standard খাটে। WaitForFirstConsumer থাকলে পড ব্যবহার না করা পর্যন্ত এটা Pending থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Claim 100Mi, Pending", bn: "ক্লেম 100Mi, Pending" } }, { kind: "add", text: { en: "StorageClass standard", bn: "স্টোরেজ ক্লাস standard" } }],
    },
    {
      title: { en: "PV binds one-to-one", bn: "PV এক-এক বাঁধা পড়ে" },
      body: {
        en: "A Pod uses the claim. A control loop finds a matching volume and binds the two. A PVC to PV binding is one-to-one. The claim is now Bound.",
        bn: "একটা পড ক্লেমটা ব্যবহার করে। একটা কন্ট্রোল লুপ মেলে এমন ভলিউম খুঁজে দুটোকে বাঁধে। PVC আর PV-র বাঁধন এক-এক। ক্লেম এখন Bound।",
      },
      changed: [{ kind: "change", text: { en: "Claim: Pending to Bound", bn: "ক্লেম: Pending থেকে Bound" } }, { kind: "add", text: { en: "PV bound 1 : 1", bn: "PV বাঁধা ১ : ১" } }],
    },
    {
      title: { en: "No match stays Pending", bn: "না মিললে Pending থাকে" },
      body: {
        en: "If no matching volume exists, the claim stays unbound indefinitely. It never binds by itself. Read the Events of the claim to see why.",
        bn: "মেলে এমন ভলিউম না থাকলে ক্লেম অনির্দিষ্টকাল unbound থাকে। নিজে থেকে কখনো বাঁধা পড়ে না। কারণ দেখতে ক্লেমের Events পড়ুন।",
      },
      changed: [{ kind: "change", text: { en: "No matching PV: Pending", bn: "মেলা PV নেই: Pending" } }],
    },
  ],
  learn: [
    { text: { en: "A Service has a cluster IP", bn: "Service-এর একটা cluster IP থাকে" }, step: 0 },
    { text: { en: "A selector picks the Pods", bn: "সিলেক্টর পড বাছে" }, step: 1 },
    { text: { en: "The EndpointSlice lists their IPs", bn: "EndpointSlice তাদের IP তালিকা করে" }, step: 2 },
    { text: { en: "A selector typo means no endpoints", bn: "সিলেক্টরে টাইপো মানে এন্ডপয়েন্ট নেই" }, step: 4 },
    { text: { en: "A claim binds one-to-one, or stays Pending", bn: "ক্লেম এক-এক বাঁধে, নয়তো Pending থাকে" }, step: 7 },
  ],
  recap: {
    en: "A Service sends traffic to the Pods its selector matches, listed in the EndpointSlice. A claim binds to one matching volume, or stays Pending.",
    bn: "Service ট্রাফিক পাঠায় সিলেক্টর যে পডগুলো মেলায় সেগুলোতে, যা EndpointSlice-এ তালিকা থাকে। ক্লেম একটা মেলা ভলিউমের সাথে বাঁধে, নয়তো Pending থাকে।",
  },
};
