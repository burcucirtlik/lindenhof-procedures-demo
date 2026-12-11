// Run: npm test. Checks the backend lock without deploying anything.
import handler from "./api/[tool].js";
import assert from "node:assert/strict";

const call = (tool, body) => {
  let out;
  handler({ method: "POST", query: { tool }, body }, { status: () => ({ json: (j) => (out = j) }) });
  return out;
};

// No token: refused, even though the unit is right.
assert.deepEqual(call("get_balance", { unit: "4B" }), { error: "not_verified" });
// Wrong date of birth: not verified, and no hint about which detail was wrong.
assert.deepEqual(call("verify_tenant", { name: "Jonas Weber", unit: "4B", birth_date: "1990-04-02" }), { verified: false });
// Right details: verified, with a token.
const v = call("verify_tenant", { name: "Jonas Weber", unit: "4B", birth_date: "1988-03-14" });
assert.equal(v.verified, true);
// Token works for 4B only.
assert.equal(call("get_balance", { unit: "4B", session_token: v.session_token }).balance_eur, 420);
assert.deepEqual(call("get_balance", { unit: "2A", session_token: v.session_token }), { error: "not_verified" });
// Locksmith refuses without explicit fee agreement.
assert.deepEqual(call("book_locksmith", { unit: "4B", time: "23:05", fee_confirmed: false }), { error: "fee_not_confirmed" });
console.log("backend lock: all checks passed");
