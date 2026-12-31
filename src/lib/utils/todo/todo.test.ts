import { describe, expect, it } from "vitest";
import {
  columnStats,
  completionStats,
  createTask,
  isPriority,
  moveTask,
  removeTask,
  setTaskPriority,
  tasksWithStatus,
  toggleTask,
  type Task
} from "./todo";

const seed: Task[] = [
  { id: "a", title: "A", priority: "high", status: "todo", completed: false },
  { id: "b", title: "B", priority: "low", status: "todo", completed: true },
  { id: "c", title: "C", priority: "medium", status: "done", completed: true }
];

describe("createTask", () => {
  it("applies defaults for priority and status", () => {
    expect(createTask({ id: "1", title: "Write" })).toEqual({
      id: "1",
      title: "Write",
      priority: "medium",
      status: "todo",
      completed: false
    });
  });

  it("keeps given priority and status and trims the title", () => {
    const task = createTask({
      id: "2",
      title: "  Ship  ",
      priority: "high",
      status: "done"
    });
    expect(task).toMatchObject({
      title: "Ship",
      priority: "high",
      status: "done"
    });
  });

  it("returns null for a blank title", () => {
    expect(createTask({ id: "3", title: "   " })).toBeNull();
  });
});

describe("task updates", () => {
  it("toggles completion without mutating the input", () => {
    const next = toggleTask(seed, "a");
    expect(next[0].completed).toBe(true);
    expect(seed[0].completed).toBe(false);
    expect(toggleTask(next, "a")[0].completed).toBe(false);
  });

  it("sets priority on the matching task only", () => {
    const next = setTaskPriority(seed, "b", "high");
    expect(next[1].priority).toBe("high");
    expect(next[0].priority).toBe("high");
    expect(next[2].priority).toBe("medium");
  });

  it("moves a task to another column", () => {
    expect(moveTask(seed, "a", "in-progress")[0].status).toBe("in-progress");
  });

  it("removes a task", () => {
    expect(removeTask(seed, "b").map((task) => task.id)).toEqual(["a", "c"]);
  });

  it("leaves unknown ids untouched", () => {
    expect(toggleTask(seed, "zzz")).toEqual(seed);
    expect(setTaskPriority(seed, "zzz", "low")).toEqual(seed);
    expect(moveTask(seed, "zzz", "done")).toEqual(seed);
  });
});

describe("queries", () => {
  it("filters tasks by column", () => {
    expect(tasksWithStatus(seed, "todo").map((task) => task.id)).toEqual([
      "a",
      "b"
    ]);
    expect(tasksWithStatus(seed, "in-progress")).toEqual([]);
  });

  it("counts completed and total per column", () => {
    expect(columnStats(seed, "todo")).toEqual({ completed: 1, total: 2 });
    expect(columnStats(seed, "in-progress")).toEqual({
      completed: 0,
      total: 0
    });
  });

  it("computes overall completion, rounded, and 0 when empty", () => {
    expect(completionStats(seed)).toEqual({
      completed: 2,
      total: 3,
      percent: 67
    });
    expect(completionStats([])).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  it("recognises priorities", () => {
    expect(isPriority("high")).toBe(true);
    expect(isPriority("urgent")).toBe(false);
    expect(isPriority(undefined)).toBe(false);
  });
});
