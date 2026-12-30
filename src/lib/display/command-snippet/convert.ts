/** Package managers a command can be shown for. */
export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

export const PACKAGE_MANAGERS: PackageManager[] = ["pnpm", "npm", "yarn", "bun"];

/** Splits a command on spaces, dropping empty pieces. No regex: plain string methods only. */
const tokenize = (command: string): string[] => command.trim().split(" ").filter((t) => t.length > 0);

/** Joins the tokens from `from` onwards. */
const rest = (tokens: string[], from: number): string => tokens.slice(from).join(" ");

/**
 * Rewrites an npm command for another package manager.
 * npm commands are returned unchanged. Unknown commands are returned as written.
 *
 * @example
 * convertCommand("npx shadcn@latest add button", "pnpm"); // "pnpm dlx shadcn@latest add button"
 */
export function convertCommand(command: string, manager: PackageManager): string {
  const cmd = command.trim();
  if (manager === "npm") return cmd;

  const t = tokenize(cmd);
  const first = t[0];
  const second = t[1];
  const third = t[2];

  if (first === "npx") {
    const args = rest(t, 1);
    return { pnpm: `pnpm dlx ${args}`, yarn: `yarn dlx ${args}`, bun: `bunx --bun ${args}` }[manager];
  }

  if (first === "npm" && isInstall(second)) {
    if (third === "--save-dev" || third === "-D") {
      const pkgs = rest(t, 3);
      return { pnpm: `pnpm add -D ${pkgs}`, yarn: `yarn add -D ${pkgs}`, bun: `bun add -d ${pkgs}` }[manager];
    }
    if (third === "--global" || third === "-g") {
      const pkgs = rest(t, 3);
      return { pnpm: `pnpm add -g ${pkgs}`, yarn: `yarn global add ${pkgs}`, bun: `bun add -g ${pkgs}` }[manager];
    }
    if (t.length === 2) return `${manager} install`;
    return `${manager} add ${rest(t, 2)}`;
  }

  if (first === "npm" && second === "ci" && t.length === 2) return `${manager} install`;

  if (first === "npm" && (second === "uninstall" || second === "remove" || second === "rm")) {
    return `${manager} remove ${rest(t, 2)}`;
  }

  if (first === "npm" && second === "create") {
    // npm needs `--` to pass flags through; the other managers take them directly.
    return `${manager} create ${t.slice(2).filter((x) => x !== "--").join(" ")}`;
  }

  if (first === "npm") return `${manager} ${rest(t, 1)}`;

  return cmd;
}

const isInstall = (word: string | undefined): boolean => word === "install" || word === "i" || word === "add";
