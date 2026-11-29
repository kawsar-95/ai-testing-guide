import type { VisualDef } from "./defs.ts";

/** The text of the "volume vs writable layer" visual. The file counts are example numbers. */
export const DEF: VisualDef = {
  id: "docker-volume-vs-writable-layer",
  title: { en: "Data survives only in a mount", bn: "ডেটা টিকে শুধু মাউন্টে" },
  promise: {
    en: "Remove a container and see which data is gone and which stays. Switch between a volume and a bind mount.",
    bn: "একটা কনটেইনার মুছে ফেলুন আর দেখুন কোন ডেটা যায় আর কোনটা থাকে। ভলিউম আর বাইন্ড মাউন্টের মধ্যে বদলান।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Write in the container", bn: "কনটেইনারে লিখুন" },
      body: {
        en: "By default, files created inside a container go into its writable layer. Here the container writes 3 files (example numbers).",
        bn: "ডিফল্টভাবে কনটেইনারের ভেতরে তৈরি ফাইল তার writable layer-এ যায়। এখানে কনটেইনার 3টা ফাইল লেখে (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "3 files in the writable layer", bn: "writable layer-এ 3টা ফাইল" } }],
    },
    {
      title: { en: "Add a mount", bn: "একটা মাউন্ট যোগ করুন" },
      body: {
        en: "A mount stores data outside the writable layer. Use the switch to pick a volume or a bind mount. From inside, the data looks the same.",
        bn: "মাউন্ট ডেটা writable layer-এর বাইরে রাখে। সুইচ দিয়ে ভলিউম বা bind mount বেছে নিন। ভেতর থেকে ডেটা একই রকম দেখায়।",
      },
      changed: [{ kind: "add", text: { en: "A volume or a bind mount", bn: "একটা ভলিউম বা bind mount" } }],
    },
    {
      title: { en: "Write to the mount", bn: "মাউন্টে লিখুন" },
      body: {
        en: "The container writes 3 files (example numbers) to the mount. A bind mount can change the host by default. With ro, the write is prevented.",
        bn: "কনটেইনার মাউন্টে 3টা ফাইল লেখে (উদাহরণ সংখ্যা)। bind mount ডিফল্টভাবে হোস্ট বদলাতে পারে। ro দিলে লেখা আটকে যায়।",
      },
      changed: [
        { kind: "add", text: { en: "3 files in the mount", bn: "মাউন্টে 3টা ফাইল" } },
        { kind: "change", text: { en: "Bind mount: host changes unless ro", bn: "bind mount: ro না হলে হোস্ট বদলায়" } },
      ],
    },
    {
      title: { en: "Remove the container", bn: "কনটেইনার মুছে ফেলুন" },
      body: {
        en: "When the container is destroyed, its writable layer goes with it. The mount lives outside the container, so its files stay.",
        bn: "কনটেইনার ধ্বংস হলে তার writable layer-ও যায়। মাউন্ট কনটেইনারের বাইরে থাকে, তাই তার ফাইল থেকে যায়।",
      },
      changed: [{ kind: "change", text: { en: "Layer files: 3 to 0", bn: "লেয়ারের ফাইল: 3 থেকে 0" } }],
    },
    {
      title: { en: "Mount it again", bn: "আবার মাউন্ট করুন" },
      body: {
        en: "A new container mounts the same volume, or the same host folder, and reads the files that the removed container wrote.",
        bn: "একটা নতুন কনটেইনার একই ভলিউম বা একই হোস্ট ফোল্ডার মাউন্ট করে, আর মুছে ফেলা কনটেইনারের লেখা ফাইল পড়ে।",
      },
      changed: [{ kind: "add", text: { en: "Container B reads the mount", bn: "কনটেইনার B মাউন্ট পড়ে" } }],
    },
    {
      title: { en: "A volume stays", bn: "ভলিউম থেকে যায়" },
      body: {
        en: "Docker does not remove a volume by itself, even when no running container uses it. docker volume rm removes it.",
        bn: "কোনো চলমান কনটেইনার ব্যবহার না করলেও Docker নিজে থেকে ভলিউম মোছে না। docker volume rm সেটা মুছে দেয়।",
      },
      changed: [{ kind: "add", text: { en: "Stays until docker volume rm", bn: "docker volume rm পর্যন্ত থাকে" } }],
    },
  ],
  learn: [
    { text: { en: "Why layer data is lost with the container", bn: "কনটেইনারের সাথে লেয়ারের ডেটা কেন যায়" }, step: 3 },
    { text: { en: "Why a bind mount can change the host", bn: "bind mount কেন হোস্ট বদলাতে পারে" }, step: 2 },
    { text: { en: "What the ro option does", bn: "ro অপশন কী করে" }, step: 2 },
    { text: { en: "How a volume outlives its container", bn: "ভলিউম কীভাবে কনটেইনারের পরও থাকে" }, step: 4 },
    { text: { en: "A volume is not removed by itself", bn: "ভলিউম নিজে থেকে মোছে না" }, step: 5 },
  ],
  recap: {
    en: "The writable layer is destroyed with the container. A volume stays. A bind mount writes to the host unless you add ro. The file counts are example numbers.",
    bn: "কনটেইনারের সাথে writable layer ধ্বংস হয়। ভলিউম থেকে যায়। ro না দিলে bind mount হোস্টে লেখে। ফাইলের সংখ্যাগুলো উদাহরণ সংখ্যা।",
  },
};
