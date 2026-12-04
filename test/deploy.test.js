import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Runs a copy of scripts/deploy.sh for a conference whose config is `config`, in a scratch tree. */
const deploy = (config) => {
  const root = mkdtempSync(join(tmpdir(), "deploy-"));
  mkdirSync(join(root, "scripts"));
  copyFileSync("scripts/deploy.sh", join(root, "scripts/deploy.sh"));
  // A host that can't be reached: anything past the guard fails differently
  writeFileSync(
    join(root, ".env.deploy"),
    "DEPLOY_HOST=nowhere.invalid\nDEPLOY_SSH_KEY=/dev/null\nDEPLOY_ROOT=/srv/www\nSITE_ROOT_URL=https://example.invalid\n",
  );
  mkdirSync(join(root, "conferences/x"), { recursive: true });
  writeFileSync(
    join(root, "conferences/x/config.json"),
    JSON.stringify(config),
  );
  const r = spawnSync("sh", [join(root, "scripts/deploy.sh"), "x"], {
    encoding: "utf-8",
  });
  return { status: r.status, out: r.stdout + r.stderr };
};

describe("deploy.sh refuses a deployDir that could wipe the web root", () => {
  for (const [name, config] of [
    ["missing", { id: "x" }],
    ["empty", { id: "x", deployDir: "" }],
    ["no app folder", { id: "x", deployDir: "x" }],
    ["absolute", { id: "x", deployDir: "/papersNavigator/x" }],
    ["climbing out", { id: "x", deployDir: "papersNavigator/../x" }],
  ])
    it(name, () => {
      const { status, out } = deploy(config);
      expect(status).not.toBe(0);
      expect(out).toMatch(/deployDir/);
    });

  it("lets papersNavigator/<id> through", () => {
    const { out } = deploy({ id: "x", deployDir: "papersNavigator/x" });
    expect(out).not.toMatch(/Refusing to deploy/);
  });
});
