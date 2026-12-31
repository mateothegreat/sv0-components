/**
 * Priority of a task. Drives the badge colour and the sort order in the
 * priority picker.
 */
export type Priority = "high" | "medium" | "low";

/**
 * Board column a task lives in.
 */
export type TaskStatus = "todo" | "in-progress" | "done";

/**
 * A single to-do item.
 */
export type Task = {
  id: string;
  title: string;
  priority: Priority;
  status: TaskStatus;
  completed: boolean;
};

/**
 * Column definition rendered by the board.
 */
export type TaskStatusDefinition = {
  id: TaskStatus;
  label: string;
  /** Tailwind colour token used for the column dot. */
  tone: "violet" | "amber" | "green";
};

/** Priorities in picker order. */
export const PRIORITIES: readonly Priority[] = ["high", "medium", "low"];

/** Human label for each priority. */
export const PRIORITY_LABELS: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low"
};

/** Board columns in display order. */
export const STATUSES: readonly TaskStatusDefinition[] = [
  { id: "todo", label: "To Do", tone: "violet" },
  { id: "in-progress", label: "In Progress", tone: "amber" },
  { id: "done", label: "Done", tone: "green" }
];

/**
 * Type guard for {@link Priority}.
 *
 * @param value - Any value to check.
 *
 * @returns `true` when the value is a known priority.
 */
export const isPriority = (value: unknown): value is Priority =>
  PRIORITIES.some((priority) => priority === value);

/**
 * Build a new task. Returns `null` when the title is blank after trimming.
 *
 * @param input - Id, title and optional priority (default `medium`) and status
 *   (default `todo`).
 *
 * @returns The new task, or `null` for an empty title.
 */
export const createTask = (input: {
  id: string;
  title: string;
  priority?: Priority;
  status?: TaskStatus;
}): Task | null => {
  const title = input.title.trim();
  if (title.length === 0) return null;
  return {
    id: input.id,
    title,
    priority: input.priority ?? "medium",
    status: input.status ?? "todo",
    completed: false
  };
};

/**
 * Flip the `completed` flag of one task.
 *
 * @param tasks - Current list.
 * @param id - Task id to toggle.
 *
 * @returns A new list with the task toggled.
 */
export const toggleTask = (tasks: readonly Task[], id: string): Task[] =>
  tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );

/**
 * Change the priority of one task.
 *
 * @param tasks - Current list.
 * @param id - Task id to update.
 * @param priority - New priority.
 *
 * @returns A new list with the priority applied.
 */
export const setTaskPriority = (
  tasks: readonly Task[],
  id: string,
  priority: Priority
): Task[] =>
  tasks.map((task) => (task.id === id ? { ...task, priority } : task));

/**
 * Move one task to another column.
 *
 * @param tasks - Current list.
 * @param id - Task id to move.
 * @param status - Destination column.
 *
 * @returns A new list with the task moved.
 */
export const moveTask = (
  tasks: readonly Task[],
  id: string,
  status: TaskStatus
): Task[] => tasks.map((task) => (task.id === id ? { ...task, status } : task));

/**
 * Remove one task.
 *
 * @param tasks - Current list.
 * @param id - Task id to remove.
 *
 * @returns A new list without the task.
 */
export const removeTask = (tasks: readonly Task[], id: string): Task[] =>
  tasks.filter((task) => task.id !== id);

/**
 * Tasks that sit in a column.
 *
 * @param tasks - Current list.
 * @param status - Column to select.
 *
 * @returns Tasks whose status matches.
 */
export const tasksWithStatus = (
  tasks: readonly Task[],
  status: TaskStatus
): Task[] => tasks.filter((task) => task.status === status);

/**
 * Completed and total counts for one column.
 *
 * @param tasks - Current list.
 * @param status - Column to count.
 *
 * @returns `completed` and `total` for that column.
 */
export const columnStats = (
  tasks: readonly Task[],
  status: TaskStatus
): { completed: number; total: number } => {
  const column = tasksWithStatus(tasks, status);
  return {
    completed: column.filter((task) => task.completed).length,
    total: column.length
  };
};

/**
 * Overall completion across the whole list.
 *
 * @param tasks - Current list.
 *
 * @returns Completed count, total count and a rounded percent (0 when empty).
 */
export const completionStats = (
  tasks: readonly Task[]
): { completed: number; total: number; percent: number } => {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
};
