import type { VisualDef } from "./defs.ts";

/** The text of the VM and containers visual. The sizes in memory are example numbers. */
export const DEF: VisualDef = {
  id: "vm-containers",
  title: { en: "VM or container: what is shared", bn: "VM নাকি কনটেইনার: কী ভাগ হয়" },
  promise: {
    en: "Stack the same apps as VMs and as containers, and watch the memory bill and the isolation line change.",
    bn: "একই অ্যাপগুলো VM হিসেবে আর কনটেইনার হিসেবে সাজান, আর দেখুন মেমরির খরচ ও আইসোলেশনের সীমানা কীভাবে বদলায়।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Same apps, same hardware", bn: "একই অ্যাপ, একই হার্ডওয়্যার" },
      body: {
        en: "Both columns run the same apps on the same hardware. A VM and a container are two ways to give each app its own place to run. Use the slider to change the number of apps.",
        bn: "দুই কলামেই একই হার্ডওয়্যারে একই অ্যাপ চলে। VM আর কনটেইনার হলো প্রতিটি অ্যাপকে নিজের জায়গা দেওয়ার দুটি উপায়। স্লাইডার দিয়ে অ্যাপের সংখ্যা বদলান।",
      },
      changed: [{ kind: "add", text: { en: "Apps on one machine", bn: "এক মেশিনে অ্যাপ" } }],
    },
    {
      title: { en: "VMs: hypervisor on top", bn: "VM: উপরে হাইপারভাইজার" },
      body: {
        en: "A VM setup puts a hypervisor on the hardware. The hypervisor gives hardware-level isolation of resources across the VMs. To each VM the hardware looks like its own virtual hardware.",
        bn: "VM সেটআপে হার্ডওয়্যারের উপরে একটি হাইপারভাইজার বসে। হাইপারভাইজার সব VM জুড়ে রিসোর্সের হার্ডওয়্যার-লেভেল আইসোলেশন দেয়। প্রতিটি VM-এর কাছে হার্ডওয়্যার তার নিজের ভার্চুয়াল হার্ডওয়্যার মনে হয়।",
      },
      changed: [{ kind: "add", text: { en: "Hypervisor layer", bn: "হাইপারভাইজার স্তর" } }],
    },
    {
      title: { en: "Each VM brings a kernel", bn: "প্রতি VM-এ একটি কার্নেল" },
      body: {
        en: "Each VM runs a complete guest OS with the app on top. Every guest OS has its own kernel, so more apps mean more kernels. The 1 GB guest OS and 0.2 GB app are example numbers.",
        bn: "প্রতিটি VM একটি সম্পূর্ণ গেস্ট OS চালায়, তার উপরে অ্যাপ। প্রতিটি গেস্ট OS-এর নিজের কার্নেল আছে, তাই অ্যাপ বাড়লে কার্নেলও বাড়ে। 1 GB গেস্ট OS আর 0.2 GB অ্যাপ উদাহরণের সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "A guest OS under every app", bn: "প্রতি অ্যাপের নিচে গেস্ট OS" } },
        { kind: "add", text: { en: "Memory bar (example numbers)", bn: "মেমরি বার (উদাহরণ সংখ্যা)" } },
      ],
    },
    {
      title: { en: "Containers share one kernel", bn: "কনটেইনার একটি কার্নেল ভাগ করে" },
      body: {
        en: "Containers skip the guest OS. Many containers share one OS kernel, which is part of the host OS. A container runtime runs them. Compare the two memory bars.",
        bn: "কনটেইনার গেস্ট OS বাদ দেয়। অনেক কনটেইনার একটি OS কার্নেল ভাগ করে, যা হোস্ট OS-এর অংশ। একটি কনটেইনার রানটাইম সেগুলো চালায়। দুটি মেমরি বার তুলনা করুন।",
      },
      changed: [
        { kind: "add", text: { en: "Host OS with one kernel", bn: "একটি কার্নেলসহ হোস্ট OS" } },
        { kind: "change", text: { en: "Memory: one OS, not many", bn: "মেমরি: একটি OS, অনেক নয়" } },
      ],
    },
    {
      title: { en: "Namespaces limit the view", bn: "নেমস্পেস দেখা সীমিত করে" },
      body: {
        en: "The container runtime asks the host OS to give each container its own view of the system. Namespace isolation limits what a container can see, such as files, network interfaces, and processes.",
        bn: "কনটেইনার রানটাইম হোস্ট OS-কে বলে প্রতিটি কনটেইনারকে সিস্টেমের নিজস্ব একটি দৃশ্য দিতে। নেমস্পেস আইসোলেশন কনটেইনার কী দেখতে পারে তা সীমিত করে, যেমন ফাইল, নেটওয়ার্ক ইন্টারফেস ও প্রসেস।",
      },
      changed: [{ kind: "add", text: { en: "A namespace round each app", bn: "প্রতি অ্যাপে নেমস্পেসের ঘের" } }],
    },
    {
      title: { en: "cgroups cap resources", bn: "cgroups রিসোর্স সীমিত করে" },
      body: {
        en: "Resource limits cap how much of the host a container may use. On Linux this is mainly done with control groups (cgroups). Each container gets a ceiling.",
        bn: "রিসোর্স লিমিট একটি কনটেইনার হোস্টের কতটা ব্যবহার করতে পারবে তা সীমিত করে। Linux-এ এটি মূলত কন্ট্রোল গ্রুপ (cgroups) দিয়ে করা হয়। প্রতিটি কনটেইনারের একটি সীমা থাকে।",
      },
      changed: [{ kind: "add", text: { en: "A cgroups ceiling per app", bn: "প্রতি অ্যাপে cgroups সীমা" } }],
    },
    {
      title: { en: "One image, same everywhere", bn: "একই ইমেজ, সব জায়গায় একই" },
      body: {
        en: "A container image is a ready-to-run package with the code, the runtime, the libraries, and default settings. The developer, the build system, and production run the same artifact.",
        bn: "কনটেইনার ইমেজ হলো কোড, রানটাইম, লাইব্রেরি ও ডিফল্ট সেটিংসহ একটি রেডি-টু-রান প্যাকেজ। ডেভেলপার, বিল্ড সিস্টেম ও প্রোডাকশন একই আর্টিফ্যাক্ট চালায়।",
      },
      changed: [{ kind: "add", text: { en: "One image feeds the containers", bn: "একটি ইমেজ থেকে কনটেইনার" } }],
    },
    {
      title: { en: "Break it: shared kernel", bn: "ভাঙুন: শেয়ার করা কার্নেল" },
      body: {
        en: "An illustration: say the kernel has a flaw. All containers share that kernel, so all are in reach. In a VM the flaw sits in one guest OS. NIST calls the VM boundary clearer.",
        bn: "একটি চিত্র: ধরুন কার্নেলে একটি ত্রুটি আছে। সব কনটেইনার সেই কার্নেল ভাগ করে, তাই সবাই নাগালে। VM-এ ত্রুটিটি একটি গেস্ট OS-এ থাকে। NIST VM-এর সীমানাকে বেশি স্পষ্ট বলে।",
      },
      changed: [
        { kind: "change", text: { en: "Flaw reaches every container", bn: "ত্রুটি সব কনটেইনারে পৌঁছায়" } },
        { kind: "change", text: { en: "VM: flaw stays in one guest", bn: "VM: ত্রুটি একটি গেস্টে" } },
      ],
    },
  ],
  learn: [
    { text: { en: "What a VM carries that a container does not", bn: "VM যা বহন করে, কনটেইনার করে না" }, step: 2 },
    { text: { en: "What containers share: one kernel", bn: "কনটেইনার কী ভাগ করে: একটি কার্নেল" }, step: 3 },
    { text: { en: "How namespaces and cgroups keep containers apart", bn: "নেমস্পেস ও cgroups কীভাবে কনটেইনার আলাদা রাখে" }, step: 5 },
    { text: { en: "Why an image runs the same everywhere", bn: "ইমেজ কেন সব জায়গায় একই চলে" }, step: 6 },
    { text: { en: "The trade-off: weight against isolation", bn: "লেনদেন: ওজন বনাম আইসোলেশন" }, step: 7 },
  ],
  recap: {
    en: "VMs give each app a guest OS and a kernel, which is heavier but has a clearer boundary. Containers share one kernel, which is lighter, with less isolation. Many teams use both. The memory sizes are examples.",
    bn: "VM প্রতিটি অ্যাপকে একটি গেস্ট OS ও কার্নেল দেয়, যা ভারী কিন্তু সীমানা বেশি স্পষ্ট। কনটেইনার একটি কার্নেল ভাগ করে, যা হালকা, তবে আইসোলেশন কম। অনেক টিম দুটোই ব্যবহার করে। মেমরির আকারগুলো উদাহরণ।",
  },
};
