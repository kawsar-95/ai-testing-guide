import type { VisualDef } from "./defs.ts";

/** The text of the network scan and hardening visual. The port list is an example server. */
export const DEF: VisualDef = {
  id: "network-scan-hardening",
  title: { en: "Close the doors Nmap sees", bn: "Nmap যে দরজা দেখে, সেগুলো বন্ধ করুন" },
  promise: {
    en: "Scan a server, then harden it and rescan to see fewer open ports.",
    bn: "একটা সার্ভার scan করুন, তারপর hardening করে আবার scan করুন আর দেখুন খোলা পোর্ট কমে গেছে।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "Written permission first", bn: "আগে লিখিত অনুমতি" },
      body: {
        en: "Before any scan, get written authorization from the owner of the network. In a penetration test it belongs in the Statement of Work.",
        bn: "যেকোনো scan-এর আগে network-এর মালিকের লিখিত অনুমতি নিন। Penetration test-এ তা Statement of Work-এ থাকে।",
      },
      changed: [{ kind: "add", text: { en: "Written permission", bn: "লিখিত অনুমতি" } }],
    },
    {
      title: { en: "Scan 1,000 ports", bn: "1,000 পোর্ট scan" },
      body: {
        en: "By default, Nmap scans the 1,000 most common ports of each protocol. The -p option scans the ports you name instead. The server below is an example.",
        bn: "ডিফল্টভাবে Nmap প্রতিটা protocol-এর সবচেয়ে প্রচলিত 1,000টা port scan করে। -p দিলে আপনার বলা port scan করে। নিচের সার্ভারটা একটা উদাহরণ।",
      },
      changed: [{ kind: "add", text: { en: "Nmap probes 1,000 ports", bn: "Nmap 1,000 port দেখে" } }],
    },
    {
      title: { en: "Open ports listed", bn: "খোলা পোর্টের তালিকা" },
      body: {
        en: "An open port has an application that accepts connections. Each open port is a way in for an attacker. This example server shows four open ports (example numbers).",
        bn: "open port মানে একটা program connection নিচ্ছে। প্রতিটা open port আক্রমণকারীর ঢোকার পথ। এই উদাহরণ সার্ভারে চারটা open port (উদাহরণ সংখ্যা)।",
      },
      changed: [{ kind: "add", text: { en: "4 open ports (example)", bn: "4টা খোলা port (উদাহরণ)" } }],
    },
    {
      title: { en: "-sV names services", bn: "-sV সার্ভিসের নাম বলে" },
      body: {
        en: "-sV turns on version detection. It asks each open port what is really running there: ssh, http, MySQL, Redis. A correct version helps decide which attacks would work.",
        bn: "-sV version detection চালু করে। এটা প্রতিটা open port-কে জিজ্ঞেস করে সেখানে আসলে কী চলছে: ssh, http, MySQL, Redis। সঠিক version জানলে বোঝা যায় কোন আক্রমণ কাজ করবে।",
      },
      changed: [{ kind: "change", text: { en: "Each port gets a service name", bn: "প্রতিটা port-এ সার্ভিসের নাম" } }],
    },
    {
      title: { en: "ss shows what listens", bn: "ss দেখায় কী শুনছে" },
      body: {
        en: "On the server, ss -tulpn lists the listening TCP and UDP sockets, the program behind each one, and numbers instead of names. Remove services the server does not need.",
        bn: "সার্ভারে ss -tulpn শোনার অবস্থায় থাকা TCP ও UDP socket দেখায়, প্রতিটার পেছনের program সহ। সার্ভারের যে service দরকার নেই, তা সরিয়ে ফেলুন।",
      },
      changed: [{ kind: "add", text: { en: "Command: ss -tulpn", bn: "কমান্ড: ss -tulpn" } }],
    },
    {
      title: { en: "Keys, no root login", bn: "key, root login নেই" },
      body: {
        en: "In sshd_config, PasswordAuthentication is yes by default. Copy your key with ssh-copy-id, test it, then set PasswordAuthentication no and PermitRootLogin no. Check with sshd -t first.",
        bn: "sshd_config-এ PasswordAuthentication ডিফল্ট yes। ssh-copy-id দিয়ে key কপি করে পরীক্ষা করুন, তারপর PasswordAuthentication no আর PermitRootLogin no দিন। আগে sshd -t চালান।",
      },
      changed: [{ kind: "change", text: { en: "Password logins: yes to no", bn: "পাসওয়ার্ড লগইন: yes থেকে no" } }],
    },
    {
      title: { en: "ufw deny incoming", bn: "ufw ইনকামিং বন্ধ" },
      body: {
        en: "ufw starts turned off. ufw default deny incoming blocks everything, then you allow SSH first. Here the firewall allows only 22 and 80 (example). Use the switch to compare.",
        bn: "ufw শুরুতে বন্ধ থাকে। ufw default deny incoming সব আটকায়, তারপর আগে SSH খুলুন। এখানে firewall শুধু 22 ও 80 খোলা রাখে (উদাহরণ)। সুইচ দিয়ে তুলনা করুন।",
      },
      changed: [{ kind: "add", text: { en: "Firewall wall: deny incoming", bn: "firewall দেয়াল: ইনকামিং বন্ধ" } }, { kind: "change", text: { en: "3306 and 6379 blocked", bn: "3306 ও 6379 বন্ধ" } }],
    },
    {
      title: { en: "Rescan: fewer doors", bn: "আবার scan: কম দরজা" },
      body: {
        en: "Run the same scan and compare. With ufw deny incoming, only the allowed ports stay open: 2 instead of 4 (example numbers). Every port still open needs a reason.",
        bn: "একই scan চালিয়ে তুলনা করুন। ufw ইনকামিং বন্ধ থাকলে শুধু অনুমতি পাওয়া port খোলা থাকে: 4-এর বদলে 2 (উদাহরণ সংখ্যা)। যে port এখনো খোলা, তার একটা কারণ থাকতে হবে।",
      },
      changed: [{ kind: "change", text: { en: "Open ports: 4 to 2 (example)", bn: "খোলা port: 4 থেকে 2 (উদাহরণ)" } }],
    },
  ],
  learn: [
    { text: { en: "Why you need written permission to scan", bn: "scan-এর জন্য কেন লিখিত অনুমতি লাগে" }, step: 0 },
    { text: { en: "What Nmap scans by default", bn: "Nmap ডিফল্টভাবে কী scan করে" }, step: 1 },
    { text: { en: "What -sV and ss tell you", bn: "-sV আর ss কী জানায়" }, step: 4 },
    { text: { en: "How keys and ufw cut the ways in", bn: "key আর ufw কীভাবে ঢোকার পথ কমায়" }, step: 6 },
    { text: { en: "Why you rescan after a change", bn: "পরিবর্তনের পর কেন আবার scan করবেন" }, step: 7 },
  ],
  recap: {
    en: "Scan with permission, see what listens, use keys instead of passwords, and deny incoming by default. The rescan shows fewer open ports. The port list is an example.",
    bn: "অনুমতি নিয়ে scan করুন, কী শুনছে দেখুন, পাসওয়ার্ডের বদলে key ব্যবহার করুন, আর ডিফল্টভাবে ইনকামিং বন্ধ রাখুন। আবার scan-এ কম খোলা port দেখা যায়। port-এর তালিকা একটা উদাহরণ।",
  },
};
