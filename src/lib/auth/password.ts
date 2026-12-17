import { hash, verify } from "@node-rs/argon2";

// Argon2id with explicit parameters (OWASP minimum: m=19 MiB, t=2, p=1).
const OPTIONS = {
  algorithm: 2, // Argon2id
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

export function hashPassword(plain: string): Promise<string> {
  return hash(plain, OPTIONS);
}

export function verifyPassword(hashed: string, plain: string): Promise<boolean> {
  return verify(hashed, plain).catch(() => false);
}

// Used to keep sign-in timing similar when the email is unknown, so the
// response does not reveal which emails have accounts.
let dummyHashPromise: Promise<string> | undefined;
export function getDummyHash(): Promise<string> {
  dummyHashPromise ??= hashPassword("not-a-real-password-dovepeak");
  return dummyHashPromise;
}
