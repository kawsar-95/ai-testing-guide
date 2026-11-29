/**
 * The data behind the Spotify play visual (components/visuals/SpotifyPlayBitrateStage.tsx).
 *
 * From the page: the app sends GET /songs/{id}, the API server checks the JWT, reads the song
 * details from SQL and returns a signed URL that works for a few hours. The app then downloads
 * the audio in chunks (range requests) straight from the CDN or blob storage. Each song is kept
 * at several bitrates: 64 kbps (saves mobile data), 128 kbps (standard), 320 kbps (premium).
 * If the signal drops, the app moves to a lower bitrate and keeps playing.
 *
 * EXAMPLE NUMBERS (not on the page): the 400 kbps good network, the 30 s buffer size, the 20 s
 * buffer at the start of playback, the 15 s windows, the 4 s chunk, and the rule "the app picks
 * the highest bitrate that is not above the network speed". The page only says "a lower bitrate".
 */

export type Bitrate = 64 | 128 | 320;

/** Bitrates from the page, highest first. */
export const BITRATES: readonly Bitrate[] = [320, 128, 64];

/** Example: the network speed before the signal drops, in kbps. */
export const GOOD_KBPS = 400;
export const MIN_SPEED = 30;
export const MAX_SPEED = 400;
export const SPEED_STEP = 10;
/** Example: the slider starts at this speed, in kbps. */
export const DEFAULT_SPEED = 100;

/** Example: the buffer holds at most this many seconds of sound. */
export const BUFFER_MAX = 30;
/** Example: seconds of sound in the buffer after the first chunks (step 3) and when playing (step 4). */
export const BUFFER_FIRST = 5;
export const BUFFER_PLAYING = 20;
/** Example: seconds that pass between two steps while the signal is weak. */
export const WINDOW_S = 15;
/** Example: seconds of sound in one chunk. */
export const CHUNK_S = 4;

export function clampSpeed(speed: number): number {
  return Math.max(MIN_SPEED, Math.min(MAX_SPEED, Math.round(speed)));
}

/** The highest bitrate that fits in the network speed; 64 kbps is the floor. */
export function pickBitrate(speed: number): Bitrate {
  return BITRATES.find((b) => b <= speed) ?? 64;
}

/** Size of one chunk in KB: bitrate (kbit/s) x seconds / 8. */
export function chunkKB(bitrate: Bitrate): number {
  return (bitrate * CHUNK_S) / 8;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const clampBuffer = (n: number) => round1(Math.max(0, Math.min(BUFFER_MAX, n)));

/** Seconds of sound gained (or lost) while playing `seconds` at this bitrate and network speed. */
export function bufferChange(speed: number, bitrate: Bitrate, seconds: number): number {
  return round1(seconds * (speed / bitrate - 1));
}

/** Network speed shown at a step: good until the signal drops at step 5, then the slider. */
export function speedAt(step: number, slider: number): number {
  return step >= 5 ? clampSpeed(slider) : GOOD_KBPS;
}

/** Seconds of sound in the buffer at a step (0 to 7) for a slider speed. */
export function bufferAt(step: number, slider: number): number {
  if (step < 3) return 0;
  if (step === 3) return BUFFER_FIRST;
  if (step === 4) return BUFFER_PLAYING;
  const speed = clampSpeed(slider);
  const afterDrop = clampBuffer(BUFFER_PLAYING + bufferChange(speed, 320, WINDOW_S));
  if (step === 5) return afterDrop;
  return clampBuffer(afterDrop + bufferChange(speed, pickBitrate(speed), WINDOW_S));
}

/** What the buffer would hold if the app stayed at 320 kbps for both windows. */
export function stayBuffer(slider: number): number {
  const speed = clampSpeed(slider);
  const afterDrop = clampBuffer(BUFFER_PLAYING + bufferChange(speed, 320, WINDOW_S));
  return clampBuffer(afterDrop + bufferChange(speed, 320, WINDOW_S));
}

export type UrlState = "none" | "signed" | "expired";

export type Scene = {
  speed: number;
  bitrate: Bitrate;
  buffer: number;
  stay: number;
  chunkKB: number;
  rebuffer: boolean;
  url: UrlState;
};

/** Everything the stage and the chips show at a step for a slider speed. */
export function sceneFor(step: number, slider: number): Scene {
  const speed = speedAt(step, slider);
  const bitrate: Bitrate = step >= 6 ? pickBitrate(speed) : 320;
  const buffer = bufferAt(step, slider);
  return {
    speed,
    bitrate,
    buffer,
    stay: stayBuffer(slider),
    chunkKB: chunkKB(bitrate),
    rebuffer: step >= 5 && buffer === 0,
    url: step < 2 ? "none" : step < 7 ? "signed" : "expired",
  };
}
