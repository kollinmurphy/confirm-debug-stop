// @ts-check
const vscode = require('vscode');

/** Built-in commands to guard. `setting` is the key under `confirmDebugStop`. */
const GUARDED_COMMANDS = [
  { id: 'workbench.action.debug.stop', setting: 'stop', label: 'Stop' },
  { id: 'workbench.action.debug.disconnect', setting: 'disconnect', label: 'Disconnect' },
  { id: 'workbench.action.debug.restart', setting: 'restart', label: 'Restart' },
];

/**
 * The session the command targets: the one VS Code passes along (as the toolbar
 * and call stack do), else the active one.
 * @param {any[]} args
 */
function targetSession(args) {
  const active = vscode.debug.activeDebugSession;
  const id = args.find((arg) => arg?.sessionId)?.sessionId ?? active?.id;
  return { id, name: id === active?.id ? launchName(active) : undefined };
}

/**
 * The name from launch.json. Some debuggers run the program in a child session
 * with a generated name such as `server.js [1234] « Server`.
 * @param {vscode.DebugSession | undefined} session
 */
function launchName(session) {
  while (session?.parentSession) session = session.parentSession;
  return session?.name;
}

/**
 * Resolves to true if the user confirms and the session is still running.
 * Without the second check, a session that ended behind the dialog could make
 * the command fall through to a different session.
 * @param {string} label
 * @param {any[]} args
 */
async function confirm(label, args) {
  const { id, name } = targetSession(args);
  let ended = false;
  const listener = vscode.debug.onDidTerminateDebugSession((session) => {
    if (session.id === id) ended = true;
  });
  try {
    const message = name ? `${label} debugging "${name}"?` : `${label} debugging?`;
    const choice = await vscode.window.showWarningMessage(message, { modal: true }, label);
    return choice === label && !ended;
  } finally {
    listener.dispose();
  }
}

/**
 * Overrides a built-in command with one that asks first. The newest
 * registration of a command wins, so disposing ours uncovers the original.
 * @param {{ id: string, setting: string, label: string }} command
 */
function guard({ id, setting, label }) {
  /** @type {vscode.Disposable} */
  let registration;

  const register = () => {
    registration = vscode.commands.registerCommand(id, async (...args) => {
      const enabled = vscode.workspace.getConfiguration('confirmDebugStop').get(setting);
      if (enabled && !(await confirm(label, args))) return;

      registration.dispose();
      try {
        await vscode.commands.executeCommand(id, ...args);
      } finally {
        register();
      }
    });
  };

  register();
  return { dispose: () => registration.dispose() };
}

/** @param {vscode.ExtensionContext} context */
exports.activate = (context) => {
  context.subscriptions.push(...GUARDED_COMMANDS.map(guard));
};
