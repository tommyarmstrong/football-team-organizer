import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("backfill coach team_members migration", () => {
  const sql = readFileSync(
    resolve(
      process.cwd(),
      "supabase/migrations/20261215180000_backfill_coach_team_members.sql",
    ),
    "utf8",
  );

  it("inserts into team_members from the team_coaches / coaches / people join", () => {
    expect(sql).toMatch(/insert into public\.team_members/i);
    expect(sql).toContain("from public.team_coaches tc");
    expect(sql).toContain("join public.coaches");
    expect(sql).toContain("join public.people");
    expect(sql).toContain("'coach'");
  });

  it("only backfills active coaches with a confirmed auth link", () => {
    expect(sql).toContain("c.active_role = true");
    expect(sql).toContain("p.auth_user_id is not null");
    expect(sql).toMatch(/account_status is distinct from 'disabled'/);
  });

  it("skips rows that already exist (safe to re-run)", () => {
    // Uses a NOT EXISTS guard rather than ON CONFLICT so the query
    // works with whichever unique-constraint shape is in place.
    expect(sql).toMatch(/not exists/i);
    expect(sql).toMatch(/tm\.team_id\s*=\s*tc\.team_id/);
    expect(sql).toMatch(/tm\.user_id\s*=\s*p\.auth_user_id/);
    expect(sql).toMatch(/tm\.role\s*=\s*'coach'/);
  });

  it("does not touch non-coach roles or disabled accounts", () => {
    expect(sql).not.toMatch(/role\s*=\s*'player'/i);
    expect(sql).not.toMatch(/role\s*=\s*'management'/i);
    expect(sql).not.toMatch(/role\s*=\s*'guardian'/i);
    expect(sql).not.toContain("account_status = 'disabled'");
  });
});
