# Confirm Debug Stop

**Are you sick and tired of accidentally hitting stop when you meant to hit restart?**

Picture it. You're eleven taps deep into your app. You've logged in, filled out
the form, and finally cornered the bug that only shows up on Tuesdays. You fix
it, glide up to the debug toolbar, and reach for the friendly green restart
button.

You hit the red square.

The app vanishes. The debugger detaches. Somewhere, a four-minute build starts
over. You stare out the window and think about woodworking.

The two buttons sit right next to each other. One means "again!" and the other
means "burn it down." This VS Code extension puts a polite little bouncer in
front of the second one:

![VS Code with a dialog asking whether to stop debugging Server, with Cancel and Stop buttons](images/prompt.jpg)

It works on the toolbar button, the Run menu, and the keyboard shortcut, because
your fingers can betray you in all three places.

## Settings

Choose how much you trust yourself:

| Setting | Default | Asks before |
| --- | --- | --- |
| `confirmDebugStop.stop` | `true` | Stopping a session |
| `confirmDebugStop.disconnect` | `true` | Disconnecting from an attached session |
| `confirmDebugStop.restart` | `false` | Restarting a session |

Restart is off by default. It was never the problem.

![The Confirm Debug Stop: Stop checkbox in the VS Code settings editor](images/settings.jpg)

## Install

Get it from the
[VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=KollinMurphy.confirm-debug-stop)
or [Open VSX](https://open-vsx.org/extension/KollinMurphy/confirm-debug-stop), or
search for "Confirm Debug Stop" in the Extensions view.

### From source

Needs Node.js and the `code` command on your `PATH`.

```bash
npm install
npm run install-local
```

Then run **Developer: Reload Window** in any open VS Code window. Finish your
current debug session first. Losing it while installing this would be a bit much.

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
could break this. If it does, the prompt will most likely just stop appearing,
and you'll be back to living dangerously.

## CI

GitHub Actions checks types, runs the tests, and packages the extension on every
push and pull request. To release, update the version in `package.json` and the
changelog, then push a matching tag such as `v0.1.1`. That publishes to the VS
Code Marketplace and Open VSX, then creates a GitHub release with the `.vsix`
attached.

The Marketplace step uses
[trusted publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing),
so it needs a policy for `release.yml` on the publisher instead of a token. Open
VSX needs an `OVSX_PAT` repository secret.
