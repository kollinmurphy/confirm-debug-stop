# Confirm Debug Stop

A VS Code extension that asks for confirmation before you stop a debug session,
so a stray click on the debug toolbar doesn't kill it. It covers the toolbar
button, the Run menu, and the keyboard shortcut.

![VS Code with a dialog asking whether to stop debugging Server, with Cancel and Stop buttons](images/prompt.jpg)

## Settings

| Setting | Default | Asks before |
| --- | --- | --- |
| `confirmDebugStop.stop` | `true` | Stopping a session |
| `confirmDebugStop.disconnect` | `true` | Disconnecting from an attached session |
| `confirmDebugStop.restart` | `false` | Restarting a session |

![The Confirm Debug Stop: Stop checkbox in the VS Code settings editor](images/settings.jpg)

## Install

Needs Node.js and the `code` command on your `PATH`.

```bash
npm install
npm run install-local
```

Then run **Developer: Reload Window** in any open VS Code window.

## Test

```bash
npm test
```

This downloads a copy of VS Code and runs real debug sessions in it. To use an
installed copy instead, set `VSCODE_PATH` to its executable:

```bash
VSCODE_PATH="/Applications/Visual Studio Code.app/Contents/MacOS/Code" npm test
```

## How it works

The extension registers its own handlers over the built-in
`workbench.action.debug.*` commands. Once you confirm, it removes its handler,
runs the original command, and registers itself again.

VS Code doesn't officially support overriding built-in commands, so an update
could break this. If it does, the worst case should be that the prompt stops
appearing.

## CI

GitHub Actions checks types, runs the tests, and packages the extension on every
push and pull request. Pushing a `v*` tag also creates a GitHub release with the
`.vsix` attached. Nothing is published to the Marketplace.
