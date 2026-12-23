# HueFrame for Paseo

**English** · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · [繁體中文（台灣）](./README.zh-TW.md) · [한국어](./README.ko.md) · [Tiếng Việt](./README.vi.md)

v0.4.0 · Desktop / Web · Requires Paseo 0.21.6 or later

Give each workspace or project a colored border or stripe so you can tell open windows apart. The theme and system title bar stay unchanged. Android and iOS are not supported.

![Three workspaces with coral, yellow and mint borders](./assets/overview-en.png)

## Install or update

In **Settings → Plugins**, enable plugins, choose the option to install from source and paste the following identifier.

```text
github:akikuno/paseo-hueframe
```

Upgrading from v0.2.0 or earlier? Disable paseo-peacock, then install HueFrame using the identifier above. Saved colors are imported once in the same browser profile and origin. For subsequent updates, run

```powershell
paseo plugin update paseo-hueframe
```

## Change a color in Settings

1. Open **Settings → Plugins → HueFrame**. Under **Workspace colors**, search by workspace, project or branch. `Current` marks the current or most recently opened workspace.
2. Click the row or **Change color**. In **Apply to**, choose `Project` for a shared color or `Workspace` for just this workspace. Choose the scope before editing.
3. Pick a swatch, open the color picker, enter a hex value such as `#3B82F6`, or click **Random**. Preview the border as you edit.
4. Click **Save** to apply. **Cancel** or **Esc** discards unsaved changes.

![HueFrame color settings and four border styles](./assets/detail-en.png)

### Shortcut

With a workspace open, press **⌘K** on macOS or **Ctrl+K** on Windows and Linux, search for `HueFrame` and select

`HueFrame: Change Workspace or Project Color`

### Appearance

| Control | Options |
|---|---|
| `Style` | `Border` (all four sides, default), `Top bar`, `Bottom bar`, or `Top + bottom` |
| `Width` | Line width, 1–12 px (default 3 px) |
| `Active` | Opacity when focused, 1–100% (default 100%) |
| `Inactive` | Opacity when unfocused, 0–100% (default 50%) |

### How colors and Reset work

The list shows a swatch and the source of the color. `Default` means no border. `Project` is inherited. `Workspace` overrides the project color.

For example, set a project to blue and one workspace to orange. To restore blue, select `Workspace` and click **Reset**. To remove the shared blue, choose `Project` and click **Reset**. Individual overrides remain. **Reset takes effect immediately.**

## Storage and limitations

Colors are saved on the Paseo host by workspace or project ID. Devices connected to the same host share them, and open windows update without a reload. Everyone who uses the host sees the same colors. Colors do not sync between different hosts. Removing the plugin deletes the colors saved on the host.

Each browser also keeps a copy in localStorage, so borders still appear while the host is offline. Saving and Reset require a connection to the host. When a device first connects after upgrading from v0.3.2 or earlier, its existing colors are added to the host. If both have a color for the same workspace or project, the host’s color is used.

Changes to Paseo’s routes or DOM may affect the border.

## CLI and local installation

Use one installation method. For a local copy, extract the ZIP, open PowerShell in the folder containing `paseo-plugin.json`, and keep the folder after installation. No npm install or build is needed.

### GitHub

```powershell
paseo plugin install github:akikuno/paseo-hueframe
```

### Local folder

```powershell
paseo plugin install .
```

### Check status, reload local changes, disable or remove

- `paseo plugin ls paseo-hueframe`
- `paseo plugin reload paseo-hueframe`
- `paseo plugin disable paseo-hueframe`
- `paseo plugin remove paseo-hueframe`

## Testing

Run the mock tests with Node.js 24. The optional Python browser test requires Playwright and Chromium and also uses a simulated Paseo API.

```text
node tests/client.mjs
python tests/browser.py
```

Built with Paseo 0.21.6 and tested in Chrome on Windows using a simulated Paseo host. The plugin starts on Windows. The desktop UI has not been verified on Windows, macOS or Linux.

---

An independent plugin inspired by John Papa’s [Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock). Not affiliated with or endorsed by either project.
