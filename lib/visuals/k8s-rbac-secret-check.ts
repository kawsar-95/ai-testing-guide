/**
 * Rules of the "who may do what, and what Secrets hide" lesson. All numbers come from the page's
 * practice run (namespace sec-lab, service account tester, Role pod-reader, Secret db-creds).
 * Nothing here is invented: the four questions and their printed answers are the page's table.
 */

export const NS_LAB = "sec-lab";
export const NS_OTHER = "default";
export const ACCOUNT = "tester";
export const ROLE_NAME = "pod-reader";
export const SECRET_NAME = "db-creds";

/** The one rule of the Role: `kubectl create role pod-reader -n sec-lab --verb=get --verb=list --verb=watch --resource=pods`. */
export const ROLE = { name: ROLE_NAME, namespace: NS_LAB, verbs: ["get", "list", "watch"], resources: ["pods"] } as const;
/** The RoleBinding `tester-reads-pods` lives in sec-lab and ties pod-reader to sec-lab:tester. */
export const BINDING = { name: "tester-reads-pods", namespace: NS_LAB, subject: `${NS_LAB}:${ACCOUNT}` } as const;

export type Question = { verb: string; resource: string; namespace: string };

/** The four `kubectl auth can-i` questions of the page, in the page's order. */
export const QUESTIONS: readonly Question[] = [
  { verb: "list", resource: "pods", namespace: NS_LAB },
  { verb: "delete", resource: "pods", namespace: NS_LAB },
  { verb: "get", resource: "secrets", namespace: NS_LAB },
  { verb: "list", resource: "pods", namespace: NS_OTHER },
];

export function question(index: number): Question {
  return QUESTIONS[Math.min(Math.max(Math.trunc(index) || 0, 0), QUESTIONS.length - 1)] as Question;
}

/** How many rules match the question. RBAC only adds permissions, so this is 0 or more, never negative. */
export function matchingRules(q: Question): number {
  const inScope = q.namespace === ROLE.namespace && q.namespace === BINDING.namespace;
  const verbOk = (ROLE.verbs as readonly string[]).includes(q.verb);
  const resourceOk = (ROLE.resources as readonly string[]).includes(q.resource);
  return inScope && verbOk && resourceOk ? 1 : 0;
}

/** Allowed only if some rule matches. There are no deny rules. */
export function allowed(q: Question): boolean {
  return matchingRules(q) > 0;
}

/** What `kubectl auth can-i` prints, and its exit code. */
export function printed(q: Question): "yes" | "no" {
  return allowed(q) ? "yes" : "no";
}
export function exitCode(q: Question): 0 | 1 {
  return allowed(q) ? 0 : 1;
}

/** The Secret of the run: the API prints the base64 text, `base64 -d` gives the value back. */
export const SECRET_BASE64 = "bm90LWEtcmVhbC1wYXNzd29yZA==";
export const SECRET_PLAIN = "not-a-real-password";
/** The prefix the docs expect in etcd when an aescbc provider encrypted the value. The run did not have it. */
export const ENC_PREFIX = "k8s:enc:aescbc:v1:";
/** Commands needed to turn the printed value into plain text. */
export const DECODE_STEPS = 1;
/** The run's cluster had no encryption at rest (the default), so the value sat in etcd as clear text. */
export const ENCRYPTED_AT_REST = false;
