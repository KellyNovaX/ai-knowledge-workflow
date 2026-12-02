import { Platform } from "obsidian";
import { execFile } from "child_process";
import { statSync } from "fs";

export async function openAntigravityApp(absoluteWorkspacePath: string): Promise<void> {
  if (!Platform.isMacOS) {
    throw new Error("Antigravity App launching is available only on macOS.");
  }

  if (!statSync(absoluteWorkspacePath, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Workspace folder does not exist: ${absoluteWorkspacePath}`);
  }

  await navigator.clipboard.writeText(absoluteWorkspacePath);
  await new Promise<void>((resolve, reject) => {
    execFile("/usr/bin/open", ["-b", "com.google.antigravity"], (error, _stdout, stderr) => {
      if (error) {
        reject(new Error(stderr.trim() || error.message));
      } else {
        resolve();
      }
    });
  });
}
