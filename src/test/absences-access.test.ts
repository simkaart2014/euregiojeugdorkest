import postgres from "postgres";
import { describe, expect, it } from "vitest";

const databaseUrl = process.env["SUPABASE_DB_URL"];

describe.skipIf(!databaseUrl)("Absence read access in the database", () => {
  async function checkAccess(mode: "member" | "removed" | "admin" | "other") {
    if (!databaseUrl) throw new Error("Database connection required");
    const sql = postgres(databaseUrl, { max: 1 });
    try {
      const policies = await sql<{ qual: string; roles: string[] }[]>`
        SELECT qual, roles FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'absences' AND cmd IN ('SELECT', 'ALL')
      `;
      expect(policies.length).toBeGreaterThan(0);
      const decisions: boolean[] = [];
      for (const policy of policies) {
        expect(policy.roles).toContain("authenticated");
        // Evaluate the deployed SQL rule with controlled membership/identity
        // inputs, without changing real users or bypassing database permissions.
        const expression = policy.qual
          .replace(/(?:public\.)?is_member\(\( SELECT auth\.uid\(\) AS uid\)\)/g, String(mode === "member" || mode === "other"))
          .replace(/(?:public\.)?has_role\(\( SELECT auth\.uid\(\) AS uid\), 'admin'::(?:public\.)?app_role\)/g, String(mode === "admin"))
          .replace(/auth\.uid\(\)/g, "'00000000-0000-0000-0000-000000000001'::uuid")
          .replace(/\buser_id\b/g, mode === "other"
            ? "'00000000-0000-0000-0000-000000000002'::uuid"
            : "'00000000-0000-0000-0000-000000000001'::uuid");
        const [result] = await sql.unsafe<{ allowed: boolean }[]>(`SELECT (${expression}) AS allowed`);
        if (!result) throw new Error("Policy evaluation missing");
        decisions.push(result.allowed);
      }
      expect(decisions.some(Boolean)).toBe(mode === "member" || mode === "admin");
    } finally {
      await sql.end();
    }
  }

  it("lets a current member read their own absence", () => checkAccess("member"));
  it("blocks a signed-in owner after membership is removed", () => checkAccess("removed"));
  it("preserves administrator access to removed members' history", () => checkAccess("admin"));
  it("does not let a member read another person's absence", () => checkAccess("other"));
});