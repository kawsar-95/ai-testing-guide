import type { Chip } from "./chips.ts";
import { DEFAULT_LOSS, FIRST_LIVE_STEP, HANDSHAKE, MAX_LOSS, MIN_LOSS, PACKETS, clampLoss, lostCount, runTcp, runUdp } from "./tcp-udp.ts";

/**
 * The live numbers of each step. `live` is the packet loss percent that the slider sets (a number).
 * Steps before the slider appears use the default loss, like the stage.
 */
export function tcpUdpChips(step: number, live: unknown): readonly Chip[] {
  const slider = typeof live === "number" && Number.isFinite(live) ? clampLoss(Math.min(MAX_LOSS, Math.max(MIN_LOSS, live))) : DEFAULT_LOSS;
  const loss = step >= FIRST_LIVE_STEP ? slider : DEFAULT_LOSS;
  const tcp = runTcp(loss);
  const udp = runUdp(loss);
  const sent: Chip = { icon: "download", label: { en: "Packets sent", bn: "পাঠানো packet" }, value: String(PACKETS) };
  const lossChip: Chip = { icon: "server", label: { en: "Packet loss", bn: "packet loss" }, value: `${loss}%` };
  if (step === 0) return [sent];
  if (step === 1) return [{ icon: "hops", label: { en: "Messages", bn: "মেসেজ" }, value: `${HANDSHAKE.length}` }, sent];
  if (step === 2) return [{ icon: "download", label: { en: "TCP got", bn: "TCP পেল" }, value: `${PACKETS} / ${PACKETS}` }, sent];
  if (step === 3) return [lossChip, { icon: "clock", label: { en: "Lost", bn: "হারাল" }, value: `${lostCount(loss)} / ${PACKETS}` }];
  if (step === 4) {
    return [lossChip, { icon: "hops", label: { en: "Sent again", bn: "আবার পাঠানো" }, value: String(tcp.resent) }, { icon: "download", label: { en: "TCP got", bn: "TCP পেল" }, value: `${tcp.delivered} / ${PACKETS}` }];
  }
  if (step === 5) return [lossChip, { icon: "download", label: { en: "UDP got", bn: "UDP পেল" }, value: `${udp.delivered} / ${PACKETS}` }];
  return [
    lossChip,
    { icon: "download", label: { en: "TCP got", bn: "TCP পেল" }, value: `${tcp.delivered} / ${PACKETS}` },
    { icon: "download", label: { en: "UDP got", bn: "UDP পেল" }, value: `${udp.delivered} / ${PACKETS}` },
    { icon: "globe", label: { en: "UDP gaps", bn: "UDP ফাঁক" }, value: String(udp.gaps) },
  ];
}
