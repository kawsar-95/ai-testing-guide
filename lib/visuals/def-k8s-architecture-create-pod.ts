import type { VisualDef } from "./defs.ts";

/** The text of the "From kubectl to a running Pod" visual. */
export const DEF: VisualDef = {
  id: "k8s-architecture-create-pod",
  title: { en: "From kubectl to a running Pod", bn: "kubectl থেকে চলমান Pod পর্যন্ত" },
  promise: {
    en: "Follow one Pod request through the API server, etcd, the scheduler and the kubelet, then drag the heartbeat silence past 50 s.",
    bn: "একটা Pod অনুরোধ API server, etcd, scheduler আর kubelet-এর ভেতর দিয়ে অনুসরণ করুন, তারপর হার্টবিটের নীরবতা 50 s পার করে দেখুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "kubectl sends it", bn: "kubectl পাঠায়" },
      body: {
        en: "You run kubectl with a Pod. The request goes to the kube-apiserver, the front end of the control plane. It is the only door you use.",
        bn: "আপনি kubectl দিয়ে একটা Pod চালান। অনুরোধ যায় kube-apiserver-এ, যা control plane-এর সামনের দরজা। আপনি শুধু এই দরজাই ব্যবহার করেন।",
      },
      changed: [{ kind: "add", text: { en: "Request: kubectl to API server", bn: "অনুরোধ: kubectl থেকে API server" } }],
    },
    {
      title: { en: "Stored in etcd", bn: "etcd-তে জমা" },
      body: {
        en: "The API server stores the Pod in etcd, the key value store that holds all cluster data. The Pod now exists, but it is Pending: no node yet.",
        bn: "API server Pod-টা etcd-তে জমা রাখে, যেখানে cluster-এর সব ডেটা থাকে। Pod এখন আছে, কিন্তু Pending: এখনো কোনো node নেই।",
      },
      changed: [{ kind: "add", text: { en: "Pod stored in etcd", bn: "Pod etcd-তে জমা" } }, { kind: "add", text: { en: "Pod status: Pending", bn: "Pod অবস্থা: Pending" } }],
    },
    {
      title: { en: "Scheduler filters", bn: "scheduler ছাঁকে" },
      body: {
        en: "The kube-scheduler sees a Pod with no node. Filtering finds the nodes where the Pod can run. Example numbers: 4 nodes, 2 fail the filter, 2 stay.",
        bn: "kube-scheduler দেখে একটা Pod-এর node নেই। ফিল্টারিং সেই node-গুলো খোঁজে যেখানে Pod চলতে পারে। উদাহরণের সংখ্যা: 4টা node, 2টা বাদ, 2টা থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Feasible nodes: 2 of 4", bn: "উপযুক্ত node: 4টার মধ্যে 2টা" } }],
    },
    {
      title: { en: "Scheduler scores", bn: "scheduler নম্বর দেয়" },
      body: {
        en: "Scoring ranks the nodes that remain and picks the most suitable one. Example scores: node-b 72, node-c 58. The Pod goes to node-b.",
        bn: "স্কোরিং বাকি node-গুলোকে র‍্যাঙ্ক করে সবচেয়ে উপযুক্তটা বাছে। উদাহরণের স্কোর: node-b 72, node-c 58। Pod যায় node-b-তে।",
      },
      changed: [{ kind: "add", text: { en: "Best node: node-b, score 72", bn: "সেরা node: node-b, স্কোর 72" } }],
    },
    {
      title: { en: "Kubelet starts it", bn: "kubelet চালু করে" },
      body: {
        en: "The kubelet is the agent on the chosen node. It takes the PodSpec and makes sure the containers run. The Pod changes from Pending to Running.",
        bn: "kubelet হলো বেছে নেওয়া node-এর এজেন্ট। সে PodSpec নেয় আর container চলছে কি না নিশ্চিত করে। Pod Pending থেকে Running হয়।",
      },
      changed: [{ kind: "change", text: { en: "Pod status: Running", bn: "Pod অবস্থা: Running" } }],
    },
    {
      title: { en: "Heartbeats", bn: "হার্টবিট" },
      body: {
        en: "Nodes send heartbeats so the cluster knows each node is available. One kind updates the Lease in kube-node-lease. Silence is 0 s, so Ready is True.",
        bn: "node হার্টবিট পাঠায়, যাতে cluster জানে node আছে। এক ধরন kube-node-lease-এর Lease আপডেট করে। নীরবতা 0 s, তাই Ready হলো True।",
      },
      changed: [{ kind: "add", text: { en: "Heartbeat: Lease renewed", bn: "হার্টবিট: Lease নবায়ন" } }, { kind: "add", text: { en: "Slider: silence in seconds", bn: "স্লাইডার: নীরবতা সেকেন্ডে" } }],
    },
    {
      title: { en: "The node goes silent", bn: "node চুপ করে" },
      body: {
        en: "Heartbeats stop. The node controller counts the silence. Drag the slider (example: 30 s). Inside the 50 s grace period, Ready stays True.",
        bn: "হার্টবিট থেমে যায়। node controller নীরবতা গোনে। স্লাইডার টানুন (উদাহরণ: 30 s)। 50 s গ্রেস পিরিয়ডের ভেতরে Ready থাকে True।",
      },
      changed: [{ kind: "change", text: { en: "Silence grows, Ready: True", bn: "নীরবতা বাড়ে, Ready: True" } }],
    },
    {
      title: { en: "Ready turns Unknown", bn: "Ready হয় Unknown" },
      body: {
        en: "If the node controller has not heard from the node in the last node-monitor-grace-period (default 50 s), Ready becomes Unknown. Drag the slider back under 50 s to undo it.",
        bn: "শেষ node-monitor-grace-period-এ (ডিফল্ট 50 s) node controller node-এর খবর না পেলে Ready হয় Unknown। স্লাইডার 50 s-এর নিচে ফেরালে আবার True।",
      },
      changed: [{ kind: "change", text: { en: "Ready: Unknown after 50 s", bn: "50 s পরে Ready: Unknown" } }],
    },
  ],
  learn: [
    { text: { en: "Why a Pod is Pending before it has a node", bn: "node পাওয়ার আগে Pod কেন Pending থাকে" }, step: 1 },
    { text: { en: "How the scheduler filters, then scores", bn: "scheduler কীভাবে আগে ছাঁকে, তারপর নম্বর দেয়" }, step: 3 },
    { text: { en: "What the kubelet does with a Pod", bn: "kubelet একটা Pod নিয়ে কী করে" }, step: 4 },
    { text: { en: "Which heartbeat silence makes Ready Unknown", bn: "কত নীরবতায় Ready হয় Unknown" }, step: 7 },
  ],
  recap: {
    en: "kubectl talks to the API server, which stores the Pod in etcd. The scheduler filters then scores, the kubelet runs the Pod, and Ready turns Unknown after 50 s of silence. Node names and scores are example numbers.",
    bn: "kubectl API server-এর সাথে কথা বলে, সে Pod etcd-তে জমা রাখে। scheduler আগে ছাঁকে, তারপর নম্বর দেয়, kubelet Pod চালায়, আর 50 s নীরবতার পর Ready হয় Unknown। node-এর নাম আর স্কোর উদাহরণের সংখ্যা।",
  },
};
