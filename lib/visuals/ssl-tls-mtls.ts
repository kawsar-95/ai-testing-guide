/**
 * The data behind the TLS visual (components/visuals/SslTlsMtlsStage.tsx).
 *
 * From the page: the handshake agrees on the version, the cipher suite and the secret key. The
 * server is always authenticated; the client only if the server sends a CertificateRequest
 * (mTLS). SSL 3.0, TLS 1.0 and TLS 1.1 must not be used or negotiated. TLS 1.2 is obsoleted
 * by TLS 1.3 but some sites still use it. There are no timings or sizes here.
 *
 * Example choices (not from the page): the client offers TLS 1.3 and TLS 1.2 in its hello, the
 * server picks TLS 1.3, and the "old client" of step 6 offers only TLS 1.1. The chips and the
 * stage take every number from these rules.
 */

export type VersionId = "SSL 3.0" | "TLS 1.0" | "TLS 1.1" | "TLS 1.2" | "TLS 1.3";

export type VersionRule = { id: VersionId; allowed: boolean };

/** Which versions a server may negotiate: SSL 3.0, TLS 1.0 and 1.1 must not be used. */
export const VERSIONS: readonly VersionRule[] = [
  { id: "SSL 3.0", allowed: false },
  { id: "TLS 1.0", allowed: false },
  { id: "TLS 1.1", allowed: false },
  { id: "TLS 1.2", allowed: true },
  { id: "TLS 1.3", allowed: true },
];

export const STEP_COUNT = 8;
/** Step (0-based) where the handshake is done and the keys are shared. */
export const KEYS_STEP = 4;
export const OLD_STEP = 6;
export const NO_CERT_STEP = 7;

export function isAllowed(version: VersionId): boolean {
  return VERSIONS.find((v) => v.id === version)?.allowed ?? false;
}

/** The versions the client offers in its hello at a step (example numbers). */
export function offered(step: number): readonly VersionId[] {
  return step === OLD_STEP ? ["TLS 1.1"] : ["TLS 1.3", "TLS 1.2"];
}

/** The version the server picks: the newest offered version that is allowed, or null. */
export function negotiated(step: number): VersionId | null {
  const ok = offered(step).filter(isAllowed);
  if (ok.length === 0) return null;
  return ok.includes("TLS 1.3") ? "TLS 1.3" : "TLS 1.2";
}

/** The version shown in the chip: the one picked, or the one that was refused. */
export function versionShown(step: number): VersionId {
  return negotiated(step) ?? offered(step)[0] ?? "TLS 1.3";
}

/** How many certificates have been checked so far. The server's always; the client's only with mTLS. */
export function certsChecked(step: number, mtls: boolean): number {
  if (step <= 1 || step === OLD_STEP) return 0;
  if (step === 2) return 1;
  if (step === NO_CERT_STEP) return 1; // the client checked the server; no client certificate came
  return mtls ? 2 : 1;
}

/** The final count when a normal handshake finishes. */
export function certsTotal(mtls: boolean): number {
  return mtls ? 2 : 1;
}

export type Outcome = "pending" | "connected" | "rejected";

/** Result of the handshake at a step. Step 7 calls without a client certificate. */
export function outcome(step: number, mtls: boolean): Outcome {
  if (step < KEYS_STEP) return "pending";
  if (step === OLD_STEP) return "rejected";
  if (step === NO_CERT_STEP) return mtls ? "rejected" : "connected";
  return "connected";
}

export function encrypted(step: number, mtls: boolean): boolean {
  return outcome(step, mtls) === "connected";
}

export type UpMsg = "hello" | "clientCert" | "httpReq" | null;
export type DownMsg = "serverCert" | "certRequest" | "httpRes" | null;
export type Centre = "none" | "keys" | "encrypted" | "refused" | "connected";
export type ClientNote = "offers" | "checked" | "clientCert" | "key" | "oldOffer" | "noCert" | null;
export type ServerNote = "verify" | "checksClient" | "noRequest" | "key" | "refusesOld" | "failsNoCert" | null;

export type Flow = {
  up: UpMsg;
  down: DownMsg;
  /** The client checks the certificate chain against the CA. */
  checkCa: boolean;
  /** The CA link (CA issued the server certificate) is drawn. */
  caIssued: boolean;
  centre: Centre;
  clientNote: ClientNote;
  serverNote: ServerNote;
};

/** What the stage shows at a step, for plain TLS (mtls false) or mutual TLS (mtls true). */
export function flow(step: number, mtls: boolean): Flow {
  const base: Flow = { up: null, down: null, checkCa: false, caIssued: step >= 1, centre: "none", clientNote: null, serverNote: null };
  switch (step) {
    case 0:
      return { ...base, up: "hello", clientNote: "offers" };
    case 1:
      return { ...base, down: "serverCert", serverNote: "verify" };
    case 2:
      return { ...base, checkCa: true, clientNote: "checked" };
    case 3:
      return mtls
        ? { ...base, up: "clientCert", down: "certRequest", clientNote: "clientCert", serverNote: "checksClient" }
        : { ...base, serverNote: "noRequest" };
    case 4:
      return { ...base, centre: "keys", clientNote: "key", serverNote: "key" };
    case 5:
      return { ...base, up: "httpReq", down: "httpRes", centre: "encrypted" };
    case 6:
      return { ...base, up: "hello", centre: "refused", clientNote: "oldOffer", serverNote: "refusesOld" };
    default:
      return mtls
        ? { ...base, down: "certRequest", centre: "refused", clientNote: "noCert", serverNote: "failsNoCert" }
        : { ...base, centre: "connected", clientNote: "noCert", serverNote: "noRequest" };
  }
}
