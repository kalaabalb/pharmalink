import { spawnSync } from "node:child_process";
import {
  createTenantContextTokenService,
} from "/identity-session-src/tenant-context-token.mjs";

const secretHex = process.env.PHARMALINK_CONTEXT_SECRET_HEX;
if (!secretHex || !/^(?:[0-9a-f]{2}){32,}$/i.test(secretHex)) {
  throw new Error("Test-only signing secret must be supplied as at least 32 bytes of hex.");
}
const secret = Buffer.from(secretHex, "hex");

const tenantA = "00000000-0000-4000-8000-000000000001";
const tenantB = "00000000-0000-4000-8000-000000000002";
const subjectA = "00000000-0000-4000-8000-000000000011";
const now = () => Math.floor(Date.now() / 1000);

function runScenario(name, token, tenantId, mode) {
  const result = spawnSync("psql", [
    "-X",
    "-v", "ON_ERROR_STOP=1",
    "-v", `context_token=${token}`,
    "-v", `tenant_id=${tenantId}`,
    "-v", `mode=${mode}`,
    "-f", "/tests/scenario.sql",
  ], { encoding: "utf8", env: process.env });

  if (result.status !== 0) {
    process.stderr.write(result.stdout ?? "");
    process.stderr.write(result.stderr ?? "");
    throw new Error(`Signed-context scenario failed: ${name}`);
  }
  process.stdout.write(`PASS: ${name}\n`);
}

const service = createTenantContextTokenService({ secret, clock: now });
const manageA = service.issue({
  tenantId: tenantA,
  subjectId: subjectA,
  permission: "tenant.records.manage",
});
const manageB = service.issue({
  tenantId: tenantB,
  subjectId: "00000000-0000-4000-8000-000000000022",
  permission: "tenant.records.manage",
});
const readA = service.issue({
  tenantId: tenantA,
  subjectId: subjectA,
  permission: "tenant.records.read",
});

const expiredService = createTenantContextTokenService({
  secret,
  clock: () => now() - 120,
});
const expired = expiredService.issue({
  tenantId: tenantA,
  subjectId: subjectA,
  permission: "tenant.records.manage",
});

const futureService = createTenantContextTokenService({
  secret,
  clock: () => now() + 3600,
});
const future = futureService.issue({
  tenantId: tenantA,
  subjectId: subjectA,
  permission: "tenant.records.manage",
});

const signatureParts = manageA.split(".");
const signature = Buffer.from(signatureParts[2], "base64url");
signature[0] ^= 0xff;
const tampered = `${signatureParts[0]}.${signatureParts[1]}.${signature.toString("base64url")}`;

const wrongSecret = createTenantContextTokenService({
  secret: "different-test-only-secret-material-at-least-32-bytes",
  clock: now,
}).issue({
  tenantId: tenantA,
  subjectId: subjectA,
  permission: "tenant.records.manage",
});

runScenario("valid tenant A manage token permits only tenant A and manage operations", manageA, tenantA, "manage");
runScenario("valid tenant B token permits only tenant B", manageB, tenantB, "manage");
runScenario("tenant A token cannot be replayed as tenant B", manageA, tenantB, "invalid");
runScenario("valid tenant A read token permits reads but denies mutations", readA, tenantA, "read");
runScenario("expired token fails closed", expired, tenantA, "invalid");
runScenario("future-issued token fails closed", future, tenantA, "invalid");
runScenario("tampered signature fails closed", tampered, tenantA, "invalid");
runScenario("wrong signing key fails closed", wrongSecret, tenantA, "invalid");
runScenario("malformed token fails closed", "v1.bad.bad", tenantA, "invalid");
runScenario("missing token fails closed", "", tenantA, "invalid");

process.stdout.write("PASS: signed tenant-context PostgreSQL integration fixture\n");
