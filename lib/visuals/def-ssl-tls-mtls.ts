import type { VisualDef } from "./defs.ts";

/** The text of the TLS and mTLS visual. */
export const DEF: VisualDef = {
  id: "ssl-tls-mtls",
  title: { en: "A TLS handshake, then mutual TLS", bn: "একটা TLS হ্যান্ডশেক, তারপর mutual TLS" },
  promise: {
    en: "Run a handshake, see the keys agreed, then ask the client for a certificate and try an old version.",
    bn: "একটা হ্যান্ডশেক চালান, কী ঠিক হতে দেখুন, তারপর ক্লায়েন্টের কাছে সার্টিফিকেট চান আর একটা পুরনো ভার্সন চেষ্টা করুন।",
  },
  minutes: 2,
  steps: [
    {
      title: { en: "ClientHello", bn: "ClientHello পাঠানো" },
      body: {
        en: "A TLS connection starts with a handshake. The client lists what it can use: the TLS versions and the cipher suites. Here it offers TLS 1.3 and TLS 1.2 (example choice).",
        bn: "TLS কানেকশন শুরু হয় হ্যান্ডশেক দিয়ে। ক্লায়েন্ট জানায় সে কী কী ব্যবহার করতে পারে: TLS ভার্সন আর cipher suite। এখানে সে TLS 1.3 ও TLS 1.2 দেয় (উদাহরণ)।",
      },
      changed: [{ kind: "add", text: { en: "ClientHello: versions, ciphers", bn: "ClientHello: ভার্সন, সাইফার" } }],
    },
    {
      title: { en: "Server shows its certificate", bn: "সার্ভার সার্টিফিকেট দেখায়" },
      body: {
        en: "The server picks the version and the cipher suite. It sends its Certificate, which ties its public key to the domain name. A CA issued it. CertificateVerify is a signature over the handshake.",
        bn: "সার্ভার ভার্সন আর cipher suite বেছে নেয়। সে তার Certificate পাঠায়, যা পাবলিক কী-কে ডোমেইন নামের সঙ্গে বাঁধে। একটা CA এটি ইস্যু করেছে। CertificateVerify হলো হ্যান্ডশেকের সিগনেচার।",
      },
      changed: [{ kind: "add", text: { en: "Certificate and CertificateVerify", bn: "Certificate আর CertificateVerify" } }, { kind: "add", text: { en: "Server picks TLS 1.3", bn: "সার্ভার TLS 1.3 বাছে" } }],
    },
    {
      title: { en: "Client checks the CA", bn: "ক্লায়েন্ট CA যাচাই করে" },
      body: {
        en: "The server is always authenticated. The client checks that the certificate comes from a CA it trusts. One certificate has been checked so far.",
        bn: "সার্ভার সবসময় অথেনটিকেটেড থাকে। ক্লায়েন্ট দেখে সার্টিফিকেটটা এমন CA থেকে এসেছে কি না, যাকে সে বিশ্বাস করে। এখন পর্যন্ত একটা সার্টিফিকেট যাচাই হয়েছে।",
      },
      changed: [{ kind: "change", text: { en: "Certificates checked: 1", bn: "যাচাই হওয়া সার্টিফিকেট: 1" } }],
    },
    {
      title: { en: "Ask for a client cert", bn: "ক্লায়েন্ট সার্টিফিকেট চাওয়া" },
      body: {
        en: "Use the switch. With mTLS the server sends a CertificateRequest, and the client answers with its own Certificate and CertificateVerify. With plain TLS the server leaves that message out.",
        bn: "সুইচ ব্যবহার করুন। mTLS-এ সার্ভার CertificateRequest পাঠায়, আর ক্লায়েন্ট নিজের Certificate ও CertificateVerify দিয়ে উত্তর দেয়। সাধারণ TLS-এ সার্ভার ওই মেসেজ বাদ দেয়।",
      },
      changed: [{ kind: "add", text: { en: "mTLS: CertificateRequest", bn: "mTLS-এ CertificateRequest" } }, { kind: "change", text: { en: "mTLS: 2 certificates checked", bn: "mTLS: 2টা সার্টিফিকেট যাচাই" } }],
    },
    {
      title: { en: "Keys agreed", bn: "কী ঠিক হলো" },
      body: {
        en: "The handshake has authenticated the parties, agreed the parameters, and set up shared keys. The record protocol will now protect the traffic with those keys.",
        bn: "হ্যান্ডশেক পক্ষগুলোকে অথেনটিকেট করেছে, প্যারামিটার ঠিক করেছে আর শেয়ার্ড কী বানিয়েছে। এখন রেকর্ড প্রোটোকল সেই কী দিয়ে ট্রাফিক সুরক্ষিত করবে।",
      },
      changed: [{ kind: "add", text: { en: "Shared secret key", bn: "শেয়ার্ড সিক্রেট কী" } }],
    },
    {
      title: { en: "Encrypted HTTP flows", bn: "এনক্রিপ্টেড HTTP চলে" },
      body: {
        en: "After the handshake, HTTP headers and bodies are encrypted. This is HTTPS. Only the two endpoints can read the data.",
        bn: "হ্যান্ডশেকের পরে HTTP হেডার আর বডি এনক্রিপ্টেড হয়। এটাই HTTPS। শুধু দুই এন্ডপয়েন্ট ডেটা পড়তে পারে।",
      },
      changed: [{ kind: "add", text: { en: "HTTP request and response, encrypted", bn: "এনক্রিপ্টেড HTTP অনুরোধ ও উত্তর" } }],
    },
    {
      title: { en: "An old version", bn: "একটা পুরনো ভার্সন" },
      body: {
        en: "A client offers only TLS 1.1. RFC 8996 says TLS 1.0 and 1.1 must not be used, and RFC 7568 says the same for SSL 3.0. The server refuses, so nothing is encrypted.",
        bn: "একটা ক্লায়েন্ট শুধু TLS 1.1 দেয়। RFC 8996 বলে TLS 1.0 ও 1.1 ব্যবহার করা যাবে না, আর SSL 3.0-র জন্য RFC 7568 একই কথা বলে। সার্ভার প্রত্যাখ্যান করে, তাই কিছুই এনক্রিপ্টেড হয় না।",
      },
      changed: [{ kind: "change", text: { en: "TLS 1.1 refused", bn: "TLS 1.1 প্রত্যাখ্যাত" } }],
    },
    {
      title: { en: "No client certificate", bn: "ক্লায়েন্ট সার্টিফিকেট নেই" },
      body: {
        en: "Now a client with no certificate calls. With mTLS the handshake fails before any request reaches the app. With plain TLS no certificate was asked for, so it connects. Flip the switch.",
        bn: "এবার সার্টিফিকেট ছাড়া একটা ক্লায়েন্ট কল করে। mTLS-এ কোনো অনুরোধ অ্যাপে পৌঁছানোর আগেই হ্যান্ডশেক ব্যর্থ হয়। সাধারণ TLS-এ সার্টিফিকেট চাওয়া হয়নি, তাই কানেক্ট হয়। সুইচটা বদলান।",
      },
      changed: [{ kind: "change", text: { en: "mTLS: rejected in handshake", bn: "mTLS: হ্যান্ডশেকেই প্রত্যাখ্যাত" } }, { kind: "change", text: { en: "Plain TLS: connected", bn: "সাধারণ TLS: সংযুক্ত" } }],
    },
  ],
  learn: [
    { text: { en: "What the handshake agrees", bn: "হ্যান্ডশেকে কী ঠিক হয়" }, step: 4 },
    { text: { en: "How the client checks the server certificate", bn: "ক্লায়েন্ট সার্ভার সার্টিফিকেট কীভাবে যাচাই করে" }, step: 2 },
    { text: { en: "What mTLS adds: a client certificate", bn: "mTLS কী যোগ করে: ক্লায়েন্ট সার্টিফিকেট" }, step: 3 },
    { text: { en: "Why TLS 1.0 and 1.1 are refused", bn: "TLS 1.0 ও 1.1 কেন প্রত্যাখ্যাত" }, step: 6 },
  ],
  recap: {
    en: "The server is always authenticated. Only with mTLS does the server also check the client certificate. SSL 3.0, TLS 1.0 and TLS 1.1 must not be used. The version offers are example choices.",
    bn: "সার্ভার সবসময় অথেনটিকেটেড থাকে। শুধু mTLS-এ সার্ভার ক্লায়েন্ট সার্টিফিকেটও যাচাই করে। SSL 3.0, TLS 1.0 ও TLS 1.1 ব্যবহার করা যাবে না। ভার্সনের প্রস্তাবগুলো উদাহরণ।",
  },
};
