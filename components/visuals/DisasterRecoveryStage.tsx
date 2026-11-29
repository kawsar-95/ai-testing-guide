"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BACKUP_INTERVAL_MIN,
  barWidth,
  costRank,
  fmtMinutes,
  meetsRpo,
  meetsRto,
  rpoMin,
  rtoMin,
  SERVERS_ON,
  showCost,
  showDelete,
  showRpo,
  showRto,
  showTargets,
  STRATEGY_IDS,
  strategyFromLive,
  TARGET_RPO_MIN,
  TARGET_RTO_MIN,
  type StrategyId,
} from "@/lib/visuals/disaster-recovery";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const r2 = (n: number) => Math.round(n * 100) / 100;

const PRIMARY = { x: 140, y: 110, w: 52 };
const BACKUP = { x: 400, y: 198, w: 44 };
const DR = { x: 660, y: 110, w: 52 };
/** The failure marker on the timeline. Bars to the left are data lost, bars to the right are downtime. */
const FX = 330;
const ROW_RPO = 350;
const ROW_RTO = 395;
const ROW_COST = 440;

const STRATEGY_LABEL: Record<StrategyId, Text> = {
  "backup-restore": { en: "Backup and restore", bn: "ব্যাকআপ ও রিস্টোর" },
  "pilot-light": { en: "Pilot light", bn: "পাইলট লাইট" },
  "warm-standby": { en: "Warm standby", bn: "ওয়ার্ম স্ট্যান্ডবাই" },
  "active-active": { en: "Active/active", bn: "অ্যাক্টিভ/অ্যাক্টিভ" },
};
const DR_NOTE: Record<StrategyId, Text> = {
  "backup-restore": { en: "data only", bn: "শুধু ডেটা" },
  "pilot-light": { en: "servers off", bn: "সার্ভার বন্ধ" },
  "warm-standby": { en: "small copy on", bn: "ছোট কপি চালু" },
  "active-active": { en: "serves traffic", bn: "ট্রাফিক দিচ্ছে" },
};
const DR_TONE: Record<StrategyId, Tone> = { "backup-restore": "violet", "pilot-light": "blue", "warm-standby": "yellow", "active-active": "green" };

type Pt = readonly [number, number];

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(c: { x: number; y: number; w: number }, toward: Pt): Pt {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = c.w + 10;
  return [r2(c.x + (dx / len) * r), r2(c.y + (dy / len) * r)];
}
/** The middle of the curve of a link (where its time pill goes). */
function curveMid(a: Pt, b: Pt, bend: number): Pt {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  return [r2(mx - ((b[1] - a[1]) * bend) / 2), r2(my + ((b[0] - a[0]) * bend) / 2)];
}

const P_C: Pt = [PRIMARY.x, PRIMARY.y];
const B_C: Pt = [BACKUP.x, BACKUP.y];
const D_C: Pt = [DR.x, DR.y];
const L_BACKUP = { from: anchor(PRIMARY, B_C), to: anchor(BACKUP, P_C), bend: 0.18 };
const L_RESTORE = { from: anchor(BACKUP, D_C), to: anchor(DR, B_C), bend: 0.18 };
const L_COPY = { from: anchor(PRIMARY, D_C), to: anchor(DR, P_C), bend: -0.2 };

/** Disaster recovery: where the data loss and the downtime fall on a timeline, for each strategy. */
export function DisasterRecoveryStage({ step, reduced, onLive }: StageProps) {
  const [pick, setPick] = useState(0);
  const strategy = strategyFromLive(pick);
  const label = useBn("Disaster recovery: a failure, the data lost (RPO) and the downtime (RTO) on a timeline", "ডিজাস্টার রিকভারি: একটা ফেইলিউর, হারানো ডেটা (RPO) আর বন্ধ থাকার সময় (RTO) টাইমলাইনে");
  const groupLabel = useBn("Strategy", "স্ট্র্যাটেজি");
  const names = [
    useBn(STRATEGY_LABEL["backup-restore"].en, STRATEGY_LABEL["backup-restore"].bn),
    useBn(STRATEGY_LABEL["pilot-light"].en, STRATEGY_LABEL["pilot-light"].bn),
    useBn(STRATEGY_LABEL["warm-standby"].en, STRATEGY_LABEL["warm-standby"].bn),
    useBn(STRATEGY_LABEL["active-active"].en, STRATEGY_LABEL["active-active"].bn),
  ];

  const deleting = showDelete(step);
  const rpo = rpoMin(strategy);
  const rto = rtoMin(strategy);
  const rpoW = barWidth(rpo);
  const rtoW = barWidth(rto);
  const rank = costRank(strategy);
  const restoring = showRto(step) && !deleting && strategy === "backup-restore";
  const replicating = deleting || (showRpo(step) && strategy !== "backup-restore");
  const servers = showRto(step) && !deleting ? SERVERS_ON[strategy] : 0;
  const drNote: Text | null = deleting ? { en: "delete copied", bn: "মুছে ফেলা কপি হলো" } : showRto(step) ? DR_NOTE[strategy] : null;
  const backupMid = curveMid(L_BACKUP.from, L_BACKUP.to, L_BACKUP.bend);
  const restoreMid = curveMid(L_RESTORE.from, L_RESTORE.to, L_RESTORE.bend);
  const copyMid = curveMid(L_COPY.from, L_COPY.to, L_COPY.bend);
  const rpoOk = meetsRpo(strategy);
  const rtoOk = meetsRto(strategy);
  const rpoTargetX = r2(FX - barWidth(TARGET_RPO_MIN));
  const rtoTargetX = r2(FX + barWidth(TARGET_RTO_MIN));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 480" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PRIMARY.x} y={PRIMARY.y + PRIMARY.w * 0.75} w={PRIMARY.w * 1.55} active={step === 0} />
        <Tile x={BACKUP.x} y={BACKUP.y + BACKUP.w * 0.75} w={BACKUP.w * 1.55} active={step === 1 || (deleting && step === 5)} />
        <Tile x={DR.x} y={DR.y + DR.w * 0.75} w={DR.w * 1.55} active={showRto(step) && !showCost(step)} />

        <Link id="dr-link-backup" from={L_BACKUP.from} to={L_BACKUP.to} bend={L_BACKUP.bend} state={showRpo(step) ? "request" : "idle"} />
        <Link id="dr-link-restore" from={L_RESTORE.from} to={L_RESTORE.to} bend={L_RESTORE.bend} state={restoring ? "response" : "idle"} />
        <Link id="dr-link-copy" from={L_COPY.from} to={L_COPY.to} bend={L_COPY.bend} state={replicating ? "request" : "idle"} />
        {!reduced && step === 1 ? <Traveller path={linkPath(L_BACKUP.from, L_BACKUP.to, L_BACKUP.bend)} /> : null}
        {!reduced && restoring ? <Traveller path={linkPath(L_RESTORE.from, L_RESTORE.to, L_RESTORE.bend)} colour="#4f9a58" /> : null}
        {!reduced && replicating ? <Traveller path={linkPath(L_COPY.from, L_COPY.to, L_COPY.bend)} /> : null}

        <IsoCube x={PRIMARY.x} y={PRIMARY.y} w={PRIMARY.w} tone="yellow" icon="server" active={step === 0} dim={!deleting} lines={[<SvgT key="a" en="Primary" bn="প্রাইমারি" />, <SvgT key="b" en="region" bn="রিজিয়ন" />]} />
        <IsoCube x={BACKUP.x} y={BACKUP.y} w={BACKUP.w} tone="blue" icon="db" active={step === 1} lines={[<SvgT key="a" en="Backups" bn="ব্যাকআপ" />]} />
        <IsoCube x={DR.x} y={DR.y} w={DR.w} tone={DR_TONE[strategy]} icon="server" active={showRto(step) && !showCost(step)} dim={!showRto(step)} lines={[<SvgT key="a" en="Second" bn="দ্বিতীয়" />, <SvgT key="b" en="Region" bn="রিজিয়ন" />]} />

        {[0, 1, 2].map((i) => (
          <circle key={i} cx={DR.x - 26 + i * 26} cy={36} r={8} fill={i < servers ? "#4f9a58" : "#fffaf2"} stroke="#46413b" strokeWidth={2} />
        ))}

        <Pill x={PRIMARY.x} y={PRIMARY.y + PRIMARY.w * 1.155 + 20} en={deleting ? "bad delete" : "down"} bn={deleting ? "ভুল মুছে ফেলা" : "বন্ধ"} />
        {drNote ? <Pill x={DR.x} y={DR.y + DR.w * 1.155 + 20} en={drNote.en} bn={drNote.bn} tone={!deleting && strategy === "active-active" ? "green" : "paper"} /> : null}
        {deleting ? <Pill x={BACKUP.x} y={BACKUP.y + BACKUP.w * 1.155 + 17} en="backup intact" bn="ব্যাকআপ অক্ষত" tone="green" /> : null}
        {showRpo(step) ? <Pill x={backupMid[0]} y={backupMid[1]} en={`every ${fmtMinutes(BACKUP_INTERVAL_MIN)}`} bn={`প্রতি ${fmtMinutes(BACKUP_INTERVAL_MIN)}`} /> : null}
        {restoring ? <Pill x={restoreMid[0]} y={restoreMid[1]} en="restore" bn="রিস্টোর" tone="green" /> : null}
        {replicating ? <Pill x={copyMid[0]} y={copyMid[1]} en={deleting ? "mirror copies all" : "replicate"} bn={deleting ? "মিরর সব কপি করে" : "রিপ্লিকেট"} /> : null}

        {/* the timeline */}
        {[ROW_RPO, ROW_RTO, ROW_COST].map((y) => (
          <rect key={y} x={16} y={y - 18} width={768} height={36} rx={10} fill="#fffaf2" fillOpacity={0.6} stroke="#e3d8c8" strokeWidth={1.5} />
        ))}
        <text x={30} y={ROW_RPO + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
          <SvgT en="RPO" bn="RPO" />
        </text>
        <text x={30} y={ROW_RTO + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
          <SvgT en="RTO" bn="RTO" />
        </text>
        {showCost(step) ? (
          <text x={30} y={ROW_COST + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
            <SvgT en="Cost" bn="খরচ" />
          </text>
        ) : null}

        <line x1={FX} y1={326} x2={FX} y2={418} stroke="#d0683a" strokeWidth={2.5} strokeDasharray="6 5" />
        <Pill x={FX} y={312} en="Disaster" bn="ডিজাস্টার" />

        {showRpo(step) ? (
          <g>
            <rect x={r2(FX - rpoW)} y={ROW_RPO - 11} width={rpoW} height={22} rx={5} fill="#f0c460" stroke="#46413b" strokeWidth={2} />
            {rpoW >= 100 ? (
              <text x={r2(FX - rpoW / 2)} y={ROW_RPO + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1d1b18">
                <SvgT en="data lost" bn="ডেটা হারায়" />
              </text>
            ) : null}
            <text x={FX + 10} y={ROW_RPO + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
              {fmtMinutes(rpo)}
            </text>
          </g>
        ) : null}

        {showRto(step) ? (
          <g>
            <rect x={FX} y={ROW_RTO - 11} width={rtoW} height={22} rx={5} fill="#d0683a" stroke="#46413b" strokeWidth={2} />
            {rtoW >= 120 ? (
              <text x={r2(FX + rtoW / 2)} y={ROW_RTO + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fffaf2">
                <SvgT en="service down" bn="সার্ভিস বন্ধ" />
              </text>
            ) : null}
            <text x={r2(FX + rtoW + 10)} y={ROW_RTO + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
              {fmtMinutes(rto)}
            </text>
          </g>
        ) : null}

        {showCost(step) ? (
          <g>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={150 + i * 26} y={ROW_COST - 9} width={18} height={18} rx={4} fill={i < rank ? "#f0c460" : "#fffaf2"} stroke="#46413b" strokeWidth={2} />
            ))}
            <text x={262} y={ROW_COST + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
              {`${rank} / 4`}
            </text>
          </g>
        ) : null}

        {showTargets(step) ? (
          <g>
            <line x1={rpoTargetX} y1={334} x2={rpoTargetX} y2={414} stroke={rpoOk ? "#4f9a58" : "#46413b"} strokeWidth={2.5} strokeDasharray="3 4" />
            <line x1={rtoTargetX} y1={334} x2={rtoTargetX} y2={414} stroke={rtoOk ? "#4f9a58" : "#46413b"} strokeWidth={2.5} strokeDasharray="3 4" />
            <Pill x={470} y={ROW_COST} en={`RPO ${fmtMinutes(TARGET_RPO_MIN)}: ${rpoOk ? "ok" : "miss"}`} bn={`RPO ${fmtMinutes(TARGET_RPO_MIN)}: ${rpoOk ? "ঠিক" : "ব্যর্থ"}`} tone={rpoOk ? "green" : "paper"} />
            <Pill x={650} y={ROW_COST} en={`RTO ${fmtMinutes(TARGET_RTO_MIN)}: ${rtoOk ? "ok" : "miss"}`} bn={`RTO ${fmtMinutes(TARGET_RTO_MIN)}: ${rtoOk ? "ঠিক" : "ব্যর্থ"}`} tone={rtoOk ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        {STRATEGY_IDS.map((id, i) => (
          <button key={id} type="button" className="btn btn-outline" aria-pressed={pick === i} aria-label={names[i]} onClick={() => { setPick(i); onLive(i); }}>
            <T en={STRATEGY_LABEL[id].en} bn={STRATEGY_LABEL[id].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
