// @cdli/holy-graph — FSL-1.1-Apache-2.0 — (c) 2026 CDLI

import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { VERSION } from "./version.js";

describe("package version", () => {
  it("matches package.json", () => {
    const pkg = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8"),
    );
    expect(VERSION).toBe(pkg.version);
  });
});
