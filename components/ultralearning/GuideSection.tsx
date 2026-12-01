import { T } from "@/components/i18n/T";
import { ULTRALEARNING_UI_BN } from "@/lib/bn/ultralearning";
import { getGuide } from "@/lib/ultralearning/guides";
import type { TopicId } from "@/lib/ultralearning/topics";
import { ULTRALEARNING_UI } from "@/lib/ultralearning/ui";

const STEP = "m-0 font-mono text-[11px] uppercase tracking-wide text-text-faint";
const BODY = "mt-1 text-[13px] leading-relaxed text-text-dim";
const PRE = "m-0 mt-1 overflow-x-auto rounded border border-border bg-surface p-3 font-mono text-[12px] leading-relaxed text-text";

/** The nine-step learning guide of one topic. Native <details>: closed by default, and each recall answer stays hidden until clicked. */
export function GuideSection({ topicId }: { topicId: TopicId }) {
  const g = getGuide(topicId);
  if (!g) return null;
  const ui = ULTRALEARNING_UI.guide;
  const bn = ULTRALEARNING_UI_BN.guide;
  const drills = [
    ["basic", g.drills.basic],
    ["intermediate", g.drills.intermediate],
    ["advanced", g.drills.advanced],
  ] as const;

  return (
    <details className="mt-3 rounded border border-border-strong px-3 py-2" data-guide={topicId}>
      <summary className="cursor-pointer font-mono text-[12px] font-medium text-accent">
        <T en={ui.summary} bn={bn.summary} />
      </summary>
      <p className="mt-2 text-[12px] text-text-faint">
        <T en={ui.hint} bn={bn.hint} />
      </p>

      <div className="mt-3 space-y-4">
        <section>
          <h4 className={STEP}><T en={ui.whatIsIt} bn={bn.whatIsIt} /></h4>
          <p className={BODY}>{g.whatIsIt}</p>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.whyQaCares} bn={bn.whyQaCares} /></h4>
          <p className={BODY}>{g.whyQaCares}</p>
          <p className={BODY}>
            <strong className="text-text"><T en={ui.analogy} bn={bn.analogy} />: </strong>
            {g.analogy}
          </p>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.twentyPercent} bn={bn.twentyPercent} /></h4>
          <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
            {g.twentyPercent.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.technical} bn={bn.technical} /></h4>
          <p className={BODY}>{g.technical.explanation}</p>
          <p className={`${STEP} mt-2`}><T en={ui.diagram} bn={bn.diagram} /></p>
          <pre className={PRE}>{g.technical.diagram}</pre>
          <p className={`${STEP} mt-2`}>
            <T en={ui.codeLabel} bn={bn.codeLabel} />: <span data-code-language>{g.technical.code.language}</span>
          </p>
          <pre className={PRE}><code>{g.technical.code.code}</code></pre>
          {g.technical.code.note && (
            <p className={BODY}>
              <strong className="text-text"><T en={ui.howToRun} bn={bn.howToRun} />: </strong>
              {g.technical.code.note}
            </p>
          )}
        </section>

        <section>
          <h4 className={STEP}><T en={ui.directApplication} bn={bn.directApplication} /></h4>
          <p className={BODY}>{g.directApplication}</p>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.drills} bn={bn.drills} /></h4>
          <ol className="m-0 mt-1 list-decimal pl-4 text-[13px] leading-relaxed text-text-dim">
            {drills.map(([key, d]) => (
              <li key={key}>
                <strong className="text-text"><T en={ui.levels[key]} bn={bn.levels[key]} />:</strong> {d.task}{" "}
                <span className="text-text-faint"><T en={ui.doneWhen} bn={bn.doneWhen} />: {d.successCheck}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.recall} bn={bn.recall} /></h4>
          <ol className="m-0 mt-1 list-decimal space-y-1 pl-4 text-[13px] leading-relaxed text-text-dim" data-recall>
            {g.recall.map((r) => (
              <li key={r.q}>
                <details>
                  <summary className="cursor-pointer text-text">
                    {r.q} <span className="font-mono text-[11px] text-accent"><T en={ui.showAnswer} bn={bn.showAnswer} /></span>
                  </summary>
                  <p className="m-0 mt-1" data-recall-answer>{r.a}</p>
                </details>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.masteryTest} bn={bn.masteryTest} /></h4>
          <p className={BODY}>{g.masteryTest.problem}</p>
          <p className={`${STEP} mt-2`}><T en={ui.passCriteria} bn={bn.passCriteria} /></p>
          <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
            {g.masteryTest.passCriteria.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.realWorld} bn={bn.realWorld} /></h4>
          <p className={BODY}>{g.realWorld}</p>
        </section>

        <section>
          <h4 className={STEP}><T en={ui.sources} bn={bn.sources} /></h4>
          <ul className="m-0 mt-1 list-disc pl-4 text-[13px] leading-relaxed text-text-dim">
            {g.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
                  {s.title}
                </a>
                : {s.claim}
              </li>
            ))}
          </ul>
          <p className="mt-1 font-mono text-[12px] text-text-faint">
            <T en={ui.verifiedOn(g.verifiedOn)} bn={bn.verifiedOn(g.verifiedOn)} />
          </p>
        </section>
      </div>
    </details>
  );
}
