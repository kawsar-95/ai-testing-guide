import type { VisualDef } from "./defs.ts";

/** The text of the Helm visual. The slider range 0 to 5 is an example; the default values are the page's. */
export const DEF: VisualDef = {
  id: "cncf-build-deliver",
  title: { en: "Helm: values, render, release, rollback", bn: "Helm: value, রেন্ডার, রিলিজ, রোলব্যাক" },
  promise: {
    en: "Change one value, render the chart, install and upgrade it, then roll back and watch the revision number.",
    bn: "একটা value বদলান, chart রেন্ডার করুন, install ও upgrade করুন, তারপর রোলব্যাক করে রিভিশন নম্বর দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "A chart and its values", bn: "chart আর তার value" },
      body: {
        en: "A chart holds templates and default values in values.yaml. Here the default replicaCount is 1. Drag the slider to pick the value you will set with --set.",
        bn: "chart-এ থাকে template আর values.yaml-এ default value। এখানে default replicaCount হলো 1। স্লাইডার টেনে --set দিয়ে বসানোর value বেছে নিন।",
      },
      changed: [{ kind: "add", text: { en: "Chart qa-demo, replicaCount 1", bn: "চার্ট qa-demo, replicaCount 1" } }],
    },
    {
      title: { en: "Values override defaults", bn: "value ডিফল্টকে বদলায়" },
      body: {
        en: "Values override the template defaults with your own information. With --set replicaCount=3 the value 3 beats the default 1. The last, right-most value wins.",
        bn: "value নিজের তথ্য দিয়ে template-এর default বদলায়। --set replicaCount=3 দিলে 3 মানটা default 1-কে হারায়। শেষের, ডানদিকের value জেতে।",
      },
      changed: [{ kind: "change", text: { en: "--set beats the default", bn: "--set ডিফল্টকে হারায়" } }],
    },
    {
      title: { en: "Render without a cluster", bn: "cluster ছাড়া রেন্ডার" },
      body: {
        en: "helm template renders the templates locally and prints the YAML. The page's run printed 4 objects, with replicas set from the value. No cluster is used. Value 0 fails the tutorial's schema.",
        bn: "helm template template-গুলো স্থানীয়ভাবে রেন্ডার করে YAML ছাপে। পেজের রানে 4টা অবজেক্ট ছাপা হয়েছে, replicas ওই value থেকে। cluster লাগে না। value 0 হলে টিউটোরিয়ালের schema ব্যর্থ হয়।",
      },
      changed: [{ kind: "add", text: { en: "Rendered YAML, 4 objects", bn: "রেন্ডার করা YAML, 4টা অবজেক্ট" } }],
    },
    {
      title: { en: "Lint the chart", bn: "chart লিন্ট করুন" },
      body: {
        en: "helm lint checks that the chart is well-formed. It prints [ERROR] for things that break installation. replicaCount 0 broke the schema in the page's run: 2 [ERROR] lines. Try 0 on the slider.",
        bn: "helm lint দেখে chart ঠিকঠাক গড়া কি না। install ভাঙার জিনিসের জন্য সে [ERROR] ছাপে। পেজের রানে replicaCount 0 হলে schema ভেঙেছে: 2টা [ERROR] লাইন। স্লাইডারে 0 দিয়ে দেখুন।",
      },
      changed: [{ kind: "add", text: { en: "helm lint: errors counted", bn: "helm lint: ত্রুটি গোনা হলো" } }],
    },
    {
      title: { en: "Install: revision 1", bn: "install: রিভিশন 1" },
      body: {
        en: "helm install creates a release named demo with the default values. After the first install the release number is 1. Release history is stored.",
        bn: "helm install default value দিয়ে demo নামে একটা release বানায়। প্রথম install-এর পর release number হয় 1। release-এর ইতিহাস রাখা হয়।",
      },
      changed: [{ kind: "add", text: { en: "Release demo, revision 1", bn: "release demo, রিভিশন 1" } }],
    },
    {
      title: { en: "Upgrade: revision 2", bn: "upgrade: রিভিশন 2" },
      body: {
        en: "helm upgrade with --set replicaCount adds a new revision: the number goes up by 1. If the value breaks the schema, the upgrade is rejected and the number stays.",
        bn: "--set replicaCount দিয়ে helm upgrade একটা নতুন রিভিশন যোগ করে: নম্বর 1 বাড়ে। value schema ভাঙলে upgrade বাতিল হয় আর নম্বর একই থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Revision 2 in the history", bn: "ইতিহাসে রিভিশন 2" } }, { kind: "change", text: { en: "Pods follow the new value", bn: "পড নতুন value মানে" } }],
    },
    {
      title: { en: "Roll back: revision 3", bn: "রোলব্যাক: রিভিশন 3" },
      body: {
        en: "helm rollback takes the release name and a revision number. Here it goes back to revision 1. A rolled back release gets a new number: revision 3 holds the content of revision 1.",
        bn: "helm rollback নেয় release-এর নাম আর একটা রিভিশন নম্বর। এখানে সে রিভিশন 1-এ ফেরে। রোলব্যাক করা release নতুন নম্বর পায়: রিভিশন 3-এ আছে রিভিশন 1-এর বিষয়বস্তু।",
      },
      changed: [{ kind: "add", text: { en: "Revision 3 = content of 1", bn: "রিভিশন 3 = রিভিশন 1-এর বিষয়বস্তু" } }, { kind: "change", text: { en: "The counter never goes back", bn: "কাউন্টার কখনো পিছোয় না" } }],
    },
  ],
  learn: [
    { text: { en: "Values override template defaults", bn: "value কীভাবে template-এর default বদলায়" }, step: 1 },
    { text: { en: "helm template renders with no cluster", bn: "cluster ছাড়াই helm template রেন্ডার করে" }, step: 2 },
    { text: { en: "helm lint counts [ERROR] lines", bn: "helm lint কীভাবে [ERROR] গোনে" }, step: 3 },
    { text: { en: "Every upgrade adds one revision", bn: "প্রতিটা upgrade একটা করে রিভিশন যোগ করে" }, step: 5 },
    { text: { en: "A rollback gets a new revision number", bn: "রোলব্যাক নতুন রিভিশন নম্বর পায়" }, step: 6 },
  ],
  recap: {
    en: "Values override defaults. helm template and helm lint check the chart before any cluster. Each upgrade and each rollback adds one revision, so a rollback never sets the number back.",
    bn: "value ডিফল্টকে বদলায়। cluster-এর আগেই helm template ও helm lint chart যাচাই করে। প্রতিটা upgrade ও রোলব্যাক একটা রিভিশন যোগ করে, তাই রোলব্যাকে নম্বর পিছোয় না।",
  },
};
