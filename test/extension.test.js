const assert = require('node:assert/strict');
const path = require('node:path');
const vscode = require('vscode');

const STOP = 'workbench.action.debug.stop';
const RESTART = 'workbench.action.debug.restart';
const settings = () => vscode.workspace.getConfiguration('confirmDebugStop');
const isRunning = () => vscode.debug.activeDebugSession !== undefined;
const settle = () => new Promise((resolve) => setTimeout(resolve, 1000));

async function until(condition) {
  const deadline = Date.now() + 10_000;
  while (!condition()) {
    assert.ok(Date.now() < deadline, `timed out waiting for ${condition}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

suite('Confirm Debug Stop', () => {
  const realDialog = vscode.window.showWarningMessage;
  let prompts;

  /** VS Code refuses to show modals under test, so answer them here. */
  const answerWith = (answer) => {
    vscode.window.showWarningMessage = async (message, _options, label) => {
      prompts.push(message);
      return answer(label);
    };
  };
  const accept = (label) => label;
  const cancel = () => undefined;

  setup(async () => {
    prompts = [];
    await vscode.extensions.getExtension('KollinMurphy.confirm-debug-stop').activate();
    await vscode.debug.startDebugging(undefined, {
      type: 'node',
      request: 'launch',
      name: 'Loop',
      program: path.join(__dirname, 'fixtures', 'loop.js'),
    });
    // The Node debugger starts a parent session, then activates a child of it.
    await until(() => vscode.debug.activeDebugSession?.parentSession);
  });

  teardown(async () => {
    vscode.window.showWarningMessage = realDialog;
    await vscode.debug.stopDebugging();
    await until(() => !isRunning());
    for (const key of ['stop', 'restart']) {
      await settings().update(key, undefined, vscode.ConfigurationTarget.Global);
    }
  });

  test('cancelling keeps the session running', async () => {
    answerWith(cancel);
    await vscode.commands.executeCommand(STOP);
    await settle();
    assert.deepEqual(prompts, ['Stop debugging "Loop"?']);
    assert.ok(isRunning());
  });

  test('asks every time, and confirming stops the session', async () => {
    answerWith(cancel);
    await vscode.commands.executeCommand(STOP);
    answerWith(accept);
    await vscode.commands.executeCommand(STOP);
    await until(() => !isRunning());
    assert.equal(prompts.length, 2);
  });

  test('stops without asking when the setting is off', async () => {
    answerWith(cancel);
    await settings().update('stop', false, vscode.ConfigurationTarget.Global);
    await vscode.commands.executeCommand(STOP);
    await until(() => !isRunning());
    assert.equal(prompts.length, 0);
  });

  test('asks before restarting when the setting is on', async () => {
    answerWith(cancel);
    await settings().update('restart', true, vscode.ConfigurationTarget.Global);
    const { id } = vscode.debug.activeDebugSession;
    await vscode.commands.executeCommand(RESTART);
    await settle();
    assert.equal(prompts.length, 1);
    assert.equal(vscode.debug.activeDebugSession?.id, id);
  });
});
