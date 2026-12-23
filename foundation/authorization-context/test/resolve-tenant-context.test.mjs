import test from "node:test";
import assert from "node:assert/strict";
import {
  AuthorizationContextError,
  resolveTenantContext,
} from "../src/resolve-tenant-context.mjs";

const TENANT_A = "tenant-a";
const TENANT_B = "tenant-b";
const principal = {
  subjectId: "user-123",
  memberships: [
    { tenantId: TENANT_A, status: "active", permissions: ["records:read"] },
    { tenantId: TENANT_B, status: "active", permissions: ["records:read"] },
  ],
};

function expectCode(code, operation) {
  assert.throws(operation, (error) => {
    assert.ok(error instanceof AuthorizationContextError);
    assert.equal(error.code, code);
    return true;
  });
}

test("requires a server-authenticated principal", () => {
  expectCode("AUTHENTICATION_REQUIRED", () =>
    resolveTenantContext({
      principal: null,
      requestedTenantId: TENANT_A,
      requiredPermission: "records:read",
    }),
  );
});

test("requires server-defined permission", () => {
  expectCode("INVALID_AUTHORIZATION_CONTEXT", () =>
    resolveTenantContext({
      principal,
      requestedTenantId: TENANT_A,
      requiredPermission: "",
    }),
  );
});

test("does not select a tenant implicitly when several memberships qualify", () => {
  expectCode("TENANT_SELECTION_REQUIRED", () =>
    resolveTenantContext({
      principal,
      requiredPermission: "records:read",
    }),
  );
});

test("resolves the explicitly selected active membership", () => {
  const context = resolveTenantContext({
    principal,
    requestedTenantId: TENANT_B,
    requiredPermission: "records:read",
  });

  assert.deepEqual(context, {
    subjectId: "user-123",
    tenantId: TENANT_B,
    permission: "records:read",
  });
  assert.equal(Object.isFrozen(context), true);
});

test("a client-selected tenant ID does not create membership", () => {
  expectCode("TENANT_ACCESS_DENIED", () =>
    resolveTenantContext({
      principal,
      requestedTenantId: "tenant-not-in-memberships",
      requiredPermission: "records:read",
    }),
  );
});

test("suspended and revoked memberships are denied", () => {
  for (const status of ["suspended", "revoked"]) {
    expectCode("TENANT_ACCESS_DENIED", () =>
      resolveTenantContext({
        principal: {
          subjectId: "user-123",
          memberships: [
            { tenantId: TENANT_A, status, permissions: ["records:read"] },
          ],
        },
        requestedTenantId: TENANT_A,
        requiredPermission: "records:read",
      }),
    );
  }
});

test("a membership without the required permission is denied", () => {
  expectCode("TENANT_ACCESS_DENIED", () =>
    resolveTenantContext({
      principal: {
        subjectId: "user-123",
        memberships: [
          { tenantId: TENANT_A, status: "active", permissions: ["records:write"] },
        ],
      },
      requestedTenantId: TENANT_A,
      requiredPermission: "records:read",
    }),
  );
});

test("duplicate active membership records fail closed", () => {
  expectCode("TENANT_ACCESS_DENIED", () =>
    resolveTenantContext({
      principal: {
        subjectId: "user-123",
        memberships: [
          { tenantId: TENANT_A, status: "active", permissions: ["records:read"] },
          { tenantId: TENANT_A, status: "active", permissions: ["records:read"] },
        ],
      },
      requestedTenantId: TENANT_A,
      requiredPermission: "records:read",
    }),
  );
});

test("a single eligible membership can be selected without a tenant hint", () => {
  const context = resolveTenantContext({
    principal: {
      subjectId: "user-123",
      memberships: [
        { tenantId: TENANT_A, status: "active", permissions: ["records:read"] },
        { tenantId: TENANT_B, status: "active", permissions: ["records:write"] },
      ],
    },
    requiredPermission: "records:read",
  });

  assert.equal(context.tenantId, TENANT_A);
});

test("does not accept an empty tenant selector", () => {
  expectCode("INVALID_AUTHORIZATION_CONTEXT", () =>
    resolveTenantContext({
      principal,
      requestedTenantId: " ",
      requiredPermission: "records:read",
    }),
  );
});
