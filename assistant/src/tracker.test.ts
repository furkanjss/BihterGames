import { describe, expect, it } from "vitest";
import { classifyResponse, escalateReminder } from "./tracker.js";

describe("classifyResponse", () => {
  it("classifies started", () => {
    expect(classifyResponse("basladim")).toBe("started");
  });

  it("classifies completed", () => {
    expect(classifyResponse("bitti")).toBe("completed");
  });

  it("classifies postponed", () => {
    expect(classifyResponse("sonra")).toBe("postponed");
  });
});

describe("escalateReminder", () => {
  it("increments level", () => {
    const next = escalateReminder({
      id: "r1",
      taskId: "t1",
      date: "2026-01-01",
      fireAt: new Date().toISOString(),
      level: 0
    });

    expect(next?.level).toBe(1);
  });
});
