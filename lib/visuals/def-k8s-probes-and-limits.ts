import type { VisualDef } from "./defs.ts";

/** The text of the probes-and-limits visual. */
export const DEF: VisualDef = {
  id: "k8s-probes-and-limits",
  title: { en: "Probes decide restarts and traffic", bn: "প্রোব ঠিক করে রিস্টার্ট আর ট্রাফিক" },
  promise: {
    en: "Fail a probe and see restart and traffic cut at different counts.",
    bn: "একটা প্রোব ব্যর্থ করুন আর দেখুন রিস্টার্ট আর ট্রাফিক বন্ধ আলাদা আলাদা গণনায় হয়।",
  },
  minutes: 3,
  steps: [
    {
      title: { en: "Startup probe waits", bn: "স্টার্টআপ প্রোব অপেক্ষা করে" },
      body: {
        en: "The container is starting. A startup probe is set, so Kubernetes runs no liveness or readiness probe until it succeeds. No Pod is ready, so the Service sends no traffic. The 40 MiB of memory is an example number.",
        bn: "কনটেইনার চালু হচ্ছে। একটা startup probe আছে, তাই সেটা সফল না হওয়া পর্যন্ত Kubernetes কোনো liveness বা readiness probe চালায় না। কোনো Pod ready নয়, তাই Service ট্রাফিক পাঠায় না। 40 MiB মেমরি একটা উদাহরণ সংখ্যা।",
      },
      changed: [
        { kind: "add", text: { en: "Startup probe: waiting", bn: "startup probe: অপেক্ষায়" } },
        { kind: "add", text: { en: "Ready Pods: 0", bn: "ready Pod: 0টা" } },
      ],
    },
    {
      title: { en: "Readiness passes", bn: "রেডিনেস সফল হয়" },
      body: {
        en: "The startup probe succeeded. Now the readiness probe passes, the Pod's Ready condition is true, and the Service sends traffic to the Pod.",
        bn: "startup probe সফল হয়েছে। এবার readiness probe সফল হয়, Pod-এর Ready condition true হয়, আর Service Pod-এ ট্রাফিক পাঠায়।",
      },
      changed: [
        { kind: "change", text: { en: "Startup probe: passed", bn: "startup probe: সফল" } },
        { kind: "change", text: { en: "Traffic flows to the Pod", bn: "Pod-এ ট্রাফিক যায়" } },
      ],
    },
    {
      title: { en: "Readiness fails", bn: "রেডিনেস ব্যর্থ হয়" },
      body: {
        en: "The readiness probe fails failureThreshold times in a row (3 by default; use the slider). The kubelet sets Ready to false and the traffic stops. The container keeps running: restarts stay 0.",
        bn: "readiness probe পরপর failureThreshold বার ব্যর্থ হয় (default 3; স্লাইডার ব্যবহার করুন)। kubelet Ready false করে আর ট্রাফিক বন্ধ হয়। কনটেইনার চলতেই থাকে: রিস্টার্ট 0 থাকে।",
      },
      changed: [
        { kind: "change", text: { en: "Ready false: traffic stops", bn: "Ready false: ট্রাফিক বন্ধ" } },
        { kind: "add", text: { en: "Restarts: still 0", bn: "রিস্টার্ট: এখনো 0" } },
      ],
    },
    {
      title: { en: "Liveness fails", bn: "লাইভনেস ব্যর্থ হয়" },
      body: {
        en: "The liveness probe fails failureThreshold times in a row. Kubernetes treats the container as unhealthy. Detect time is failureThreshold × periodSeconds: 3 × 10 = 30 s by default.",
        bn: "liveness probe পরপর failureThreshold বার ব্যর্থ হয়। Kubernetes কনটেইনারটাকে unhealthy ধরে। শনাক্ত করার সময় failureThreshold × periodSeconds: default-এ 3 × 10 = 30 s।",
      },
      changed: [
        { kind: "add", text: { en: "Liveness failed at threshold", bn: "সীমায় liveness ব্যর্থ" } },
        { kind: "add", text: { en: "Detect time: threshold × period", bn: "শনাক্ত সময়: সীমা × period" } },
      ],
    },
    {
      title: { en: "Container restarts", bn: "কনটেইনার রিস্টার্ট হয়" },
      body: {
        en: "A liveness failure restarts that container. Restarts: 1. The new container goes through the startup probe again, so traffic stays off until readiness passes.",
        bn: "liveness ব্যর্থ হলে সেই কনটেইনার রিস্টার্ট হয়। রিস্টার্ট: 1। নতুন কনটেইনার আবার startup probe পার হয়, তাই readiness সফল না হওয়া পর্যন্ত ট্রাফিক বন্ধ থাকে।",
      },
      changed: [
        { kind: "change", text: { en: "Restarts: 1", bn: "রিস্টার্ট: 1" } },
        { kind: "change", text: { en: "Startup probe waits again", bn: "startup probe আবার অপেক্ষায়" } },
      ],
    },
    {
      title: { en: "Memory passes the limit", bn: "মেমরি সীমা পেরোয়" },
      body: {
        en: "The container asks for 50 MiB and has a limit of 100 MiB, then tries to allocate 250 MiB. It goes over the limit, so the kernel's out-of-memory system steps in.",
        bn: "কনটেইনার 50 MiB চায়, তার সীমা 100 MiB, তারপর সে 250 MiB নিতে চায়। সে সীমা পেরোয়, তাই kernel-এর out-of-memory ব্যবস্থা সক্রিয় হয়।",
      },
      changed: [
        { kind: "change", text: { en: "Memory: 250 MiB vs limit 100", bn: "মেমরি: 250 MiB, সীমা 100" } },
        { kind: "add", text: { en: "Readiness passes again", bn: "readiness আবার সফল" } },
      ],
    },
    {
      title: { en: "OOMKilled, then restart", bn: "OOMKilled, তারপর রিস্টার্ট" },
      body: {
        en: "The kernel stops the process. If it is PID 1 and the container may be restarted, Kubernetes restarts it. Last state: OOMKilled, exit code 137. Restarts: 2 (an example count).",
        bn: "kernel প্রসেসটা থামিয়ে দেয়। সেটা PID 1 হলে আর কনটেইনার রিস্টার্ট-যোগ্য হলে Kubernetes সেটা রিস্টার্ট করে। শেষ অবস্থা: OOMKilled, exit code 137। রিস্টার্ট: 2 (উদাহরণ সংখ্যা)।",
      },
      changed: [
        { kind: "add", text: { en: "OOMKilled, exit code 137", bn: "OOMKilled, এক্সিট কোড 137" } },
        { kind: "change", text: { en: "Restarts: 2 (example)", bn: "রিস্টার্ট: 2 (উদাহরণ)" } },
      ],
    },
  ],
  learn: [
    { text: { en: "A startup probe holds back the other probes", bn: "startup probe বাকি প্রোবগুলোকে আটকে রাখে" }, step: 0 },
    { text: { en: "A failed readiness probe only stops traffic", bn: "ব্যর্থ readiness probe শুধু ট্রাফিক বন্ধ করে" }, step: 2 },
    { text: { en: "Detect time = failureThreshold × periodSeconds", bn: "শনাক্ত করার সময় = failureThreshold × periodSeconds" }, step: 3 },
    { text: { en: "A failed liveness probe restarts the container", bn: "ব্যর্থ liveness probe কনটেইনার রিস্টার্ট করায়" }, step: 4 },
    { text: { en: "Going over a memory limit ends in OOMKilled", bn: "মেমরি সীমা পেরোলে শেষে OOMKilled হয়" }, step: 6 },
  ],
  recap: {
    en: "Readiness decides traffic, liveness decides restarts, and a memory limit is enforced by an OOM kill. Detect time is failureThreshold × periodSeconds. The memory use of 40 MiB and the restart count of 2 are example numbers.",
    bn: "readiness ট্রাফিক ঠিক করে, liveness রিস্টার্ট ঠিক করে, আর মেমরি সীমা প্রয়োগ হয় OOM kill দিয়ে। শনাক্ত করার সময় failureThreshold × periodSeconds। 40 MiB মেমরি আর 2 রিস্টার্ট উদাহরণ সংখ্যা।",
  },
};
