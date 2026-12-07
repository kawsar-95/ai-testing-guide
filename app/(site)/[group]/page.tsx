import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { T } from "@/components/i18n/T";
import { reveal } from "@/components/motion/reveal";
import { GROUPS, getGroup } from "@/lib/nav";
import { partNumber } from "@/lib/ui";

const LABEL = "font-mono text-[12px] font-medium tracking-normal";

export const dynamicParams = false;

/** The index of a tutorial group, at /<group>/. The pages of the group are at /<group>/<page>/. */
export function generateStaticParams() {
  return GROUPS.map((group) => ({ group: group.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[group]">): Promise<Metadata> {
  const { group: slug } = await params;
  const group = getGroup(slug);
  if (!group) notFound();
  return { title: group.title, description: `The ${group.pages.length} parts of ${group.title}, in the order to read them.` };
}

export default async function GroupPage({ params }: PageProps<"/[group]">) {
  const { group: slug } = await params;
  const group = getGroup(slug);
  if (!group) notFound();
  const count = group.pages.length;
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 pb-6 sm:px-6 sm:pt-14">
      <header className="max-w-3xl" {...reveal("up", 0)}>
        <p className={`${LABEL} text-text-faint`}>
          <T en={`Tutorial · ${count} ${count === 1 ? "part" : "parts"}`} bn={`টিউটোরিয়াল · ${count}টি পার্ট`} />
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.025em] text-balance text-text">
          {group.title}
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-pretty text-text-dim sm:text-lg sm:leading-relaxed">
          <T en="Open a part to read it. The parts are in the order to read them." bn="একটি পার্ট খুলে পড়ুন। পার্টগুলো পড়ার ক্রমে সাজানো আছে।" />
        </p>
      </header>

      <section aria-labelledby="group-parts" className="mt-9 sm:mt-10">
        <h2 id="group-parts" className={`${LABEL} border-b border-border-strong pb-3 text-text-dim`}>
          <T en="Parts" bn="পার্ট" />
        </h2>
        <ol className="m-0 list-none p-0">
          {group.pages.map((page, index) => (
            <li key={page.slug} className="row-hover border-b border-border" {...reveal("up", index)}>
              <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-3 py-3">
                <span aria-hidden="true" className="font-mono text-[12px] tabular-nums text-text-faint">
                  {partNumber(page.part)}
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 font-display text-xl font-medium leading-snug text-text">
                    <Link href={page.href} className="text-text no-underline hover:text-accent">
                      {page.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-text-dim">{page.description}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
