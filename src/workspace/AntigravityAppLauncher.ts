import { Platform } from "obsidian";
import { execFile } from "child_process";
import { createHash } from "crypto";
import { realpath, stat } from "fs/promises";
import { basename } from "path";
import { promisify } from "util";
import selectProject from "./select-antigravity-project.jxa";

const run = promisify(execFile);

export async function openAntigravityApp(absoluteWorkspacePath: string): Promise<string> {
  if (!Platform.isMacOS) {
    throw new Error("Antigravity App launching is available only on macOS.");
  }
  const folder = await realpath(absoluteWorkspacePath);
  if (!(await stat(folder)).isDirectory()) {
    throw new Error(`Workspace path is not a folder: ${folder}`);
  }

  const name = basename(folder) || "/";
  const suffix = createHash("sha256").update(folder).digest("hex").slice(0, 8);
  await run("/usr/bin/open", ["-b", "com.google.antigravity"]);
  try {
    const { stdout } = await run("/usr/bin/osascript", [
      "-l", "JavaScript", "-e", selectProject, folder, name, `${name} (${suffix})`
    ], { timeout: 90000 });
    return stdout.trim();
  } catch (error) {
    const { stderr, killed } = error as { stderr?: string; killed?: boolean };
    if (stderr?.includes("-1743")) {
      throw new Error("请在系统设置 → 隐私与安全性 → 自动化中，允许 Obsidian 控制系统事件，然后重试。");
    }
    throw new Error(killed ? "选择项目超时，请检查 Antigravity 当前窗口。"
      : stderr?.trim() || "无法操作 Antigravity 项目选择器。");
  }
}
