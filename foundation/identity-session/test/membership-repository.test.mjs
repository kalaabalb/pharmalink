import test from "node:test";
import assert from "node:assert/strict";
import { createMembershipRepository } from "../src/membership-repository.mjs";

function fakeDb(rows) {
  const calls = [];
  return {
    calls,
    async query(sql, values) {
      calls.push({ sql, values });
      return { rows };
    },
  };
}

test("loads current memberships and persisted permissions by principal", async () => {
  const db = fakeDb([
    {
      tenant_id: "tenant-a",
      status: "active",
      permissions: ["tenant.read", "tenant.manage"],
    },
    {
      tenant_id: "tenant-b",
      status: "suspended",
      permissions: [],
    },
  ]);
  const memberships = await createMembershipRepository(db)
    .listMembershipsForPrincipal("principal-1");

  assert.deepEqual(memberships, [
    {
      tenantId: "tenant-a",
      status: "active",
      permissions: ["tenant.read", "tenant.manage"],
    },
    {
      tenantId: "tenant-b",
      status: "suspended",
      permissions: [],
    },
  ]);
  assert.equal(Object.isFrozen(memberships[0]), true);
  assert.equal(Object.isFrozen(memberships[0].permissions), true);
  assert.deepEqual(db.calls[0].values, ["principal-1"]);
  assert.match(db.calls[0].sql, /m\.principal_id = \$1/);
  assert.match(db.calls[0].sql, /t\.status = 'active'/);
});

test("does not return permissions for inactive memberships or tenants", async () => {
  const db = fakeDb([
    { tenant_id: "tenant-a", status: "revoked", permissions: [] },
    { tenant_id: "tenant-b", status: "suspended", permissions: [] },
  ]);
  const memberships = await createMembershipRepository(db)
    .listMembershipsForPrincipal("principal-1");
  assert.deepEqual(memberships.map((m) => m.permissions), [[], []]);
});

test("rejects invalid principal IDs before querying", async () => {
  const db = fakeDb([]);
  const repository = createMembershipRepository(db);
  await assert.rejects(repository.listMembershipsForPrincipal(" "), /principal ID/);
  assert.equal(db.calls.length, 0);
});

test("fails closed on duplicate tenant rows and malformed permission results", async () => {
  const duplicate = fakeDb([
    { tenant_id: "tenant-a", status: "active", permissions: [] },
    { tenant_id: "tenant-a", status: "active", permissions: [] },
  ]);
  await assert.rejects(
    createMembershipRepository(duplicate).listMembershipsForPrincipal("principal-1"),
    /invalid or duplicate membership/,
  );

  const malformed = fakeDb([
    { tenant_id: "tenant-a", status: "active", permissions: ["", 3] },
  ]);
  await assert.rejects(
    createMembershipRepository(malformed).listMembershipsForPrincipal("principal-1"),
    /invalid or duplicate membership/,
  );
});

test("requires a trusted server-side query client", () => {
  assert.throws(() => createMembershipRepository({}), /trusted server-side SQL/);
});
