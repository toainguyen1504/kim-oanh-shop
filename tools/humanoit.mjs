// Optional local tool. Keep third-party packages and character data outside Git.
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { existsSync, mkdirSync } from "node:fs";

const revision = "959065747c8c8a414a30b73dd648870ffa357086";
const home = join(homedir(), ".kim-oanh", "studio");
const editor = join(home, revision);
const assets = join(home, "private");
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 12))
  throw Error("Cần Node.js 22.12 trở lên.");
mkdirSync(home, { recursive: true });
function run(command, args, cwd = editor, capture = false) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: capture ? "pipe" : "inherit",
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw Error(result.stderr || "Không thể chạy " + command);
  return result.stdout?.trim();
}
if (!existsSync(editor)) {
  run("git", ["init", editor], home);
}
if (
  existsSync(join(editor, ".git")) &&
  !existsSync(join(editor, "package.json"))
) {
  run("git", [
    "fetch",
    "--depth=1",
    "https://github.com/azakhary/humanoit.git",
    revision,
  ]);
  run("git", ["checkout", "--detach", revision]);
}
if (run("git", ["rev-parse", "HEAD"], editor, true) !== revision)
  throw Error("Kiểm tra bản Humanoit cục bộ tại " + editor);
if (!existsSync(join(editor, "node_modules", ".package-lock.json"))) {
  if (!process.env.npm_execpath) throw Error("Chạy bằng npm run humanoit");
  run(process.execPath, [
    process.env.npm_execpath,
    "ci",
    "--ignore-scripts",
    "--no-fund",
    "--no-audit",
  ]);
}
if (
  !existsSync(join(editor, ".env.local")) ||
  !existsSync(join(assets, "PrivateAssets", "Materials", "manifest.json"))
)
  run(process.execPath, ["scripts/local-setup.mjs", "--home", assets]);
const ready =
  existsSync(join(editor, "output", "web", "editor.html")) &&
  existsSync(join(editor, "output", "web", "pack-worker.js"));
run(process.execPath, [
  "--max-old-space-size=6144",
  "scripts/start-editor.mjs",
  ...(ready ? ["--preview", "--port", "5848"] : []),
]);
