// @cdli/holy-graph — FSL-1.1-Apache-2.0 — (c) 2026 CDLI
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { join } from "node:path";
import { createFixtureRepo, type FixtureRepo } from "../../tests/helpers/fixture-repo.js";
import { extract } from "../extract/index.js";
import type { Dataset } from "../schema/v1.js";
import { findFileInDataset, handleGetCochangeNeighbors } from "./tools.js";

describe("findFileInDataset", () => {
  let fixture: FixtureRepo;
  let dataset: Dataset;

  beforeAll(async () => {
    fixture = createFixtureRepo([
      {
        message: "initial",
        files: {
          "src/auth.ts": "export const a = 1;",
          "src/session.ts": "export const s = 1;",
          "lib/auth.ts": "export const b = 1;",
        },
      },
      {
        message: "auth + session",
        files: {
          "src/auth.ts": "export const a = 2;",
          "src/session.ts": "export const s = 2;",
        },
      },
    ]);
    dataset = await extract({
      repo: fixture.path,
      showProgress: false,
      deltaConfig: { maxFilesPerCommit: 80, minFileTotalTouches: 1, exclude: [] },
    });
  });

  afterAll(() => fixture?.cleanup());

  it("accepts repo-relative paths", () => {
    expect(findFileInDataset(dataset, "src/auth.ts")?.path).toBe("src/auth.ts");
    expect(findFileInDataset(dataset, "./src/auth.ts")?.path).toBe("src/auth.ts");
  });

  it("accepts absolute paths inside the repo", () => {
    // agents usually pass absolute paths; the tool schema advertises them
    const abs = join(fixture.path, "src", "auth.ts");
    expect(findFileInDataset(dataset, abs)?.path).toBe("src/auth.ts");
    expect(findFileInDataset(dataset, join(fixture.path, "lib", "auth.ts"))?.path).toBe(
      "lib/auth.ts",
    );
  });

  it("still returns null for files that aren't in the dataset", () => {
    expect(findFileInDataset(dataset, join(fixture.path, "src", "missing.ts"))).toBeNull();
  });

  it("cochange neighbors work with an absolute path", () => {
    const res = handleGetCochangeNeighbors(dataset, {
      path: join(fixture.path, "src", "auth.ts"),
    });
    expect(res.target.path).toBe("src/auth.ts");
    expect(res.neighbors.map((n) => n.path)).toContain("src/session.ts");
  });
});
