import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/i18n/T";
import { CONTENTS_HOME } from "@/lib/contents";

// Not in the sitemap, and not for search engines: only the service worker shows it.
export const metadata: Metadata = {
  title: "You are offline",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
};

/**
 * The service worker shows this page when the reader is offline and the page they asked for is not
 * saved on the device. The page may exist, so this text must not say that it does not (QA-001).
 */
export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      <p className="font-mono text-[12px] font-medium tracking-normal text-text-faint">
        <T en="Offline" bn="অফলাইন" />
      </p>
      <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.025em] text-balance text-text">
        <T en="You are offline" bn="আপনি অফলাইনে আছেন" />
      </h1>
      <p className="mt-4 text-[17px] leading-relaxed text-pretty text-text-dim sm:text-lg sm:leading-relaxed">
        <T
          en="This page is not saved on this device yet. Open a page that you already read, or connect to the internet and try again."
          bn="এই পেজটি এখনও এই ডিভাইসে সেভ করা নেই। আগে পড়া কোনো পেজ খুলুন, অথবা ইন্টারনেটে যুক্ত হয়ে আবার চেষ্টা করুন।"
        />
      </p>
      <p className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-6">
        <Link href="/" className="inline-flex min-h-6 pointer-coarse:min-h-11 items-center font-mono text-sm text-accent no-underline transition-colors hover:text-text">
          <T en="Back to the home page" bn="হোম পেজে ফিরুন" />
        </Link>
        <Link href={CONTENTS_HOME} className="inline-flex min-h-6 pointer-coarse:min-h-11 items-center font-mono text-sm text-accent no-underline transition-colors hover:text-text">
          <T en="Open the contents" bn="সূচিপত্র খুলুন" />
        </Link>
      </p>
    </div>
  );
}
