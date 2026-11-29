import type { VisualDef } from "./defs.ts";

/** The text of the Kubernetes rolling-update visual. Mid-rollout Pod counts are example numbers. */
export const DEF: VisualDef = {
  id: "k8s-basics-rolling-update",
  title: { en: "Desired state and a rolling update", bn: "কাঙ্ক্ষিত অবস্থা আর রোলিং আপডেট" },
  promise: {
    en: "Change an image and watch a new ReplicaSet replace Pods one step at a time. Then only scale, and see that no new ReplicaSet appears.",
    bn: "image বদলান আর দেখুন একটা নতুন ReplicaSet ধাপে ধাপে Pod বদলে দিচ্ছে। তারপর শুধু সংখ্যা বাড়ান, দেখুন নতুন ReplicaSet আসে না।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Declare replicas", bn: "replicas ঘোষণা করুন" },
      body: {
        en: "You write the desired state in the Deployment spec: replicas 3 and an nginx image. The object is a record of intent. Nothing runs yet.",
        bn: "আপনি Deployment spec-এ কাঙ্ক্ষিত অবস্থা লেখেন: replicas 3 আর একটা nginx image। object-টা শুধু ইচ্ছার রেকর্ড। এখনো কিছু চলছে না।",
      },
      changed: [{ kind: "add", text: { en: "spec.replicas: 3", bn: "spec.replicas: 3 লেখা হলো" } }],
    },
    {
      title: { en: "ReplicaSet makes Pods", bn: "ReplicaSet Pod বানায়" },
      body: {
        en: "The Deployment rolls out a ReplicaSet, and the ReplicaSet creates the Pods. It keeps the number of Pods equal to replicas. Status shows 3 / 3 ready.",
        bn: "Deployment একটা ReplicaSet চালু করে, আর ReplicaSet Pod-গুলো বানায়। সে Pod-এর সংখ্যা replicas-এর সমান রাখে। status দেখায় 3 / 3 প্রস্তুত।",
      },
      changed: [{ kind: "add", text: { en: "ReplicaSet with 3 Pods", bn: "৩টা Pod-সহ ReplicaSet" } }],
    },
    {
      title: { en: "Delete one Pod", bn: "একটা Pod মুছুন" },
      body: {
        en: "You delete one Pod. The ReplicaSet creates a new one, so the count returns to 3. In the tutorial run, the new Pod was Running 3 seconds later.",
        bn: "আপনি একটা Pod মুছে দেন। ReplicaSet একটা নতুন Pod বানায়, তাই সংখ্যা আবার 3 হয়। টিউটোরিয়ালের run-এ নতুন Pod ৩ সেকেন্ড পরে Running ছিল।",
      },
      changed: [{ kind: "change", text: { en: "Ready 2 / 3, then 3 / 3", bn: "প্রস্তুত 2 / 3, তারপর 3 / 3" } }],
    },
    {
      title: { en: "Change the spec", bn: "spec বদলান" },
      body: {
        en: "Use the switch. A new image changes the Pod template (.spec.template). Replicas 5 does not. Only a template change starts a rollout.",
        bn: "সুইচ ব্যবহার করুন। নতুন image Pod template (.spec.template) বদলায়। replicas 5 তা বদলায় না। শুধু template বদলালে rollout শুরু হয়।",
      },
      changed: [{ kind: "change", text: { en: "Image 1.16.1, or replicas 5", bn: "image 1.16.1, বা replicas 5" } }],
    },
    {
      title: { en: "A second ReplicaSet?", bn: "দ্বিতীয় ReplicaSet?" },
      body: {
        en: "Image: a new ReplicaSet is created and starts a Pod. Replicas: no new ReplicaSet, the first one adds Pods. Pod counts in the middle are example numbers.",
        bn: "image হলে: একটা নতুন ReplicaSet তৈরি হয়ে একটা Pod চালায়। replicas হলে: নতুন ReplicaSet নেই, প্রথমটাই Pod বাড়ায়। মাঝের Pod সংখ্যা নমুনা।",
      },
      changed: [{ kind: "add", text: { en: "New ReplicaSet 76df5b8bb8", bn: "নতুন ReplicaSet 76df5b8bb8" } }],
    },
    {
      title: { en: "Shift the Pods", bn: "Pod সরান" },
      body: {
        en: "Image: the new ReplicaSet scales up while the old one scales down (example numbers). By default at least 75% stay up and at most 125%. Replicas: Pods keep being added.",
        bn: "image হলে: নতুন ReplicaSet scale up হয়, পুরোনোটা scale down হয় (নমুনা সংখ্যা)। default-এ অন্তত 75% চালু থাকে, সর্বোচ্চ 125%। replicas হলে: Pod বাড়তে থাকে।",
      },
      changed: [{ kind: "change", text: { en: "Old scales down, new scales up", bn: "পুরোনো কমে, নতুন বাড়ে" } }],
    },
    {
      title: { en: "Rollout ends", bn: "rollout শেষ" },
      body: {
        en: "Image: the new ReplicaSet has 3 Pods and the old one has 0, as in kubectl get rs. Replicas: still one ReplicaSet, now 5 / 5 ready. Scaling started no rollout.",
        bn: "image হলে: নতুন ReplicaSet-এ 3টা Pod, পুরোনোটায় 0, যেমন kubectl get rs-এ। replicas হলে: এখনো একটাই ReplicaSet, এখন 5 / 5 প্রস্তুত। scale করায় rollout হয়নি।",
      },
      changed: [{ kind: "change", text: { en: "2 ReplicaSets, or still 1", bn: "২টা ReplicaSet, বা এখনো ১টা" } }],
    },
  ],
  learn: [
    { text: { en: "Desired state lives in the spec", bn: "কাঙ্ক্ষিত অবস্থা spec-এ থাকে" }, step: 0 },
    { text: { en: "A ReplicaSet keeps the Pod count", bn: "ReplicaSet Pod-এর সংখ্যা ধরে রাখে" }, step: 2 },
    { text: { en: "Only a template change starts a rollout", bn: "শুধু template বদলালে rollout শুরু হয়" }, step: 4 },
    { text: { en: "A rollout swaps ReplicaSets; scaling does not", bn: "rollout ReplicaSet বদলায়; scale বদলায় না" }, step: 6 },
  ],
  recap: {
    en: "A new image changes the Pod template, so a second ReplicaSet replaces the first one step by step. Scaling only changes replicas, and the same ReplicaSet adds Pods.",
    bn: "নতুন image Pod template বদলায়, তাই দ্বিতীয় ReplicaSet ধাপে ধাপে প্রথমটার জায়গা নেয়। scale শুধু replicas বদলায়, আর একই ReplicaSet Pod বাড়ায়।",
  },
};
