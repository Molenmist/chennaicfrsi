import { WorkerEntrypoint } from "cloudflare:workers";
import { scryptSync, timingSafeEqual, randomBytes } from "node:crypto";

export class CryptoService extends WorkerEntrypoint {
  async hashPassword(password) {
    const salt = randomBytes(8).toString("hex");

    const derived = scryptSync(password, salt, 64, {
      N: 32768,
      r: 8,
      p: 1,
      maxmem: 34603008,
    });

    return `scrypt:32768:8:1$${salt}$${derived.toString("hex")}`;
  }

  async verifyPassword(password, storedHash) {
    const parts = storedHash.split("$");

    if (parts.length !== 3 || parts[0] !== "scrypt:32768:8:1") {
      return false;
    }

    const [, salt, expectedHex] = parts;

    const derived = scryptSync(password, salt, 64, {
      N: 32768,
      r: 8,
      p: 1,
      maxmem: 34603008,
    });

    const expected = Buffer.from(expectedHex, "hex");

    if (expected.length !== derived.length) {
      return false;
    }

    return timingSafeEqual(derived, expected);
  }
}

export default {
  async fetch() {
    return new Response("Not found", { status: 404 });
  },
};
