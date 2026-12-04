import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import * as vscode from "vscode";
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  State,
} from "vscode-languageclient/node";

// The client id must match the settings prefix: vscode-languageclient reads
// `<id>.trace.server` to trace the LSP traffic.
const CLIENT_ID = "apica";
const CLIENT_NAME = "Apica Language Server";
const DEFAULT_SERVER = "apic";
const RELEASES_URL = "https://github.com/LucaStarz/apica-compiler/releases/latest";

let client: LanguageClient | undefined;
let outputChannel: vscode.OutputChannel | undefined;
let statusItem: vscode.StatusBarItem | undefined;
// Serializes start / stop / restart so concurrent triggers never overlap.
let pending: Promise<void> = Promise.resolve();

function serialize(task: () => Promise<void>): Promise<void> {
  pending = pending.then(task, task);
  return pending;
}

function isExecutable(file: string): boolean {
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile()) {
      return false;
    }
    if (process.platform !== "win32") {
      fs.accessSync(file, fs.constants.X_OK);
    }
    return true;
  } catch {
    return false;
  }
}

function executableNames(name: string): string[] {
  if (process.platform !== "win32" || path.extname(name) !== "") {
    return [name];
  }
  const exts = (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";").filter(Boolean);
  return [name, ...exts.map((ext) => name + ext.toLowerCase())];
}

/** Looks `name` up in PATH, then in the usual install folders VS Code may not inherit. */
function findInPath(name: string): string | undefined {
  const home = os.homedir();
  const dirs = [
    ...(process.env.PATH ?? "").split(path.delimiter),
    path.join(home, ".cargo", "bin"),
    path.join(home, ".local", "bin"),
    "/usr/local/bin",
    "/opt/homebrew/bin",
  ].filter(Boolean);

  for (const dir of dirs) {
    for (const candidate of executableNames(name)) {
      const full = path.join(dir, candidate);
      if (isExecutable(full)) {
        return full;
      }
    }
  }
  return undefined;
}

/** Expands `~` and `${workspaceFolder}`, and resolves relative paths against the workspace. */
function expandPath(raw: string): string {
  const folder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  let value = raw.replace(/\$\{workspaceFolder\}/g, folder ?? "");
  if (value === "~" || value.startsWith("~/") || value.startsWith("~\\")) {
    value = path.join(os.homedir(), value.slice(1));
  }
  if (!path.isAbsolute(value) && folder) {
    value = path.resolve(folder, value);
  }
  return value;
}

function resolveServerCommand(): { command?: string; args: string[]; tried: string } {
  const config = vscode.workspace.getConfiguration("apica");
  const configured = (config.get<string>("server.path") ?? "").trim() || DEFAULT_SERVER;
  const args = config.get<string[]>("server.args") ?? ["lsp"];

  // A bare command name (no separator) is looked up in PATH.
  if (!configured.includes("/") && !configured.includes("\\") && !configured.startsWith("~")) {
    return { command: findInPath(configured), args, tried: configured };
  }

  const expanded = expandPath(configured);
  const found = executableNames(expanded).find(isExecutable);
  return { command: found, args, tried: expanded };
}

function setStatus(text: string, tooltip: string, error = false): void {
  if (!statusItem) {
    return;
  }
  statusItem.text = text;
  statusItem.tooltip = tooltip;
  statusItem.backgroundColor = error
    ? new vscode.ThemeColor("statusBarItem.errorBackground")
    : undefined;
  statusItem.show();
}

async function reportMissingServer(tried: string): Promise<void> {
  setStatus("$(error) Apica", `apic not found (${tried})`, true);
  const openSettings = "Open Settings";
  const download = "Download apic";
  const choice = await vscode.window.showErrorMessage(
    `Apica: the language server executable "${tried}" was not found. ` +
      "Install apica-compiler or set apica.server.path.",
    openSettings,
    download
  );
  if (choice === openSettings) {
    await vscode.commands.executeCommand("workbench.action.openSettings", "apica.server.path");
  } else if (choice === download) {
    await vscode.env.openExternal(vscode.Uri.parse(RELEASES_URL));
  }
}

async function startClient(): Promise<void> {
  const { command, args, tried } = resolveServerCommand();
  if (!command) {
    void reportMissingServer(tried);
    return;
  }

  // No `transport`: the client still talks over stdio, but `TransportKind.stdio` would
  // append `--stdio` to the arguments, which `apic` before 0.5.0 rejects.
  const serverOptions: ServerOptions = {
    command,
    args,
    options: { cwd: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath },
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector: [
      { scheme: "file", language: "apica" },
      { scheme: "untitled", language: "apica" },
    ],
    outputChannel,
    traceOutputChannel: outputChannel,
  };

  const newClient = new LanguageClient(CLIENT_ID, CLIENT_NAME, serverOptions, clientOptions);
  newClient.onDidChangeState(({ newState }) => {
    if (newState === State.Running) {
      setStatus("$(check) Apica", `Apica language server running (${command})`);
    } else if (newState === State.Starting) {
      setStatus("$(sync~spin) Apica", "Apica language server starting…");
    } else {
      setStatus("$(debug-disconnect) Apica", "Apica language server stopped", true);
    }
  });

  client = newClient;
  try {
    await newClient.start();
    outputChannel?.appendLine(`[apica] started ${command} ${args.join(" ")}`);
  } catch (err) {
    client = undefined;
    const message = err instanceof Error ? err.message : String(err);
    setStatus("$(error) Apica", `Failed to start the language server: ${message}`, true);
    const showLogs = "Show Logs";
    const choice = await vscode.window.showErrorMessage(
      `Apica: failed to start the language server: ${message}`,
      showLogs
    );
    if (choice === showLogs) {
      outputChannel?.show(true);
    }
  }
}

async function stopClient(): Promise<void> {
  const current = client;
  client = undefined;
  if (current && current.state !== State.Stopped) {
    try {
      await current.stop();
    } catch {
      // The server may already be gone; nothing else to clean up.
    }
  }
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  outputChannel = vscode.window.createOutputChannel(CLIENT_NAME);
  statusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusItem.name = CLIENT_NAME;
  statusItem.command = "apica.showOutput";
  context.subscriptions.push(outputChannel, statusItem);

  context.subscriptions.push(
    vscode.commands.registerCommand("apica.restartServer", () =>
      serialize(async () => {
        await stopClient();
        await startClient();
        if (client) {
          vscode.window.showInformationMessage("Apica Language Server restarted.");
        }
      })
    ),
    vscode.commands.registerCommand("apica.showOutput", () => outputChannel?.show(true)),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (
        event.affectsConfiguration("apica.server.path") ||
        event.affectsConfiguration("apica.server.args")
      ) {
        void serialize(async () => {
          await stopClient();
          await startClient();
        });
      }
    })
  );

  await serialize(startClient);
}

export function deactivate(): Promise<void> {
  return serialize(stopClient);
}
