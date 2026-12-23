# HueFrame for Paseo

[English](./README.md) · [日本語](./README.ja.md) · **简体中文** · [繁體中文（台灣）](./README.zh-TW.md) · [한국어](./README.ko.md) · [Tiếng Việt](./README.vi.md)

v0.4.0 · Desktop / Web · 需要 Paseo 0.21.6 或更高版本

为工作区或项目设置不同颜色的边框或横线，方便区分同时打开的窗口。主题和系统标题栏保持不变。不支持 Android 和 iOS。

![用珊瑚色、黄色和薄荷色边框区分三个工作区](./assets/overview-en.png)

## 安装与更新

在「设置 → 插件」中启用插件，选择从源安装，粘贴以下标识符。

```text
github:akikuno/paseo-hueframe
```

从 v0.2.0 或更早版本迁移时，请先禁用 paseo-peacock，再使用上述标识符安装 HueFrame。在相同的浏览器配置和来源下，已保存的颜色会导入一次。后续更新请运行以下命令。

```powershell
paseo plugin update paseo-hueframe
```

## 在设置中更改颜色

1. 打开「设置 → 插件 → HueFrame」。在 `Workspace colors` 中按工作区、项目或分支名称搜索。`Current` 表示当前或最近打开的工作区。
2. 点击对应的行或 `Change color`。先在 `Apply to` 中选择范围。选 `Project` 可设置项目共用颜色，选 `Workspace` 则只修改当前选中的工作区。
3. 点击色块、使用取色器、输入十六进制色值（如 `#3B82F6`），或点击 `Random` 随机选色。调整时可实时预览边框。
4. 点击 `Save` 保存。点击 `Cancel` 或按 Esc 放弃未保存的更改。

![HueFrame 颜色设置和四种边框样式](./assets/detail-en.png)

### 快捷键

打开工作区后按 ⌘K（macOS）或 Ctrl+K（Windows 和 Linux），搜索 `HueFrame` 并选择以下命令。

`HueFrame: Change Workspace or Project Color`

### 调整边框

| 选项 | 说明 |
|---|---|
| `Style` | `Border`（四边，默认）、`Top bar`（顶部）、`Bottom bar`（底部）、`Top + bottom`（上下两边） |
| `Width` | 线宽 1–12 px（默认 3 px） |
| `Active` | 窗口获得焦点时的不透明度，1–100%（默认 100%） |
| `Inactive` | 窗口失去焦点时的不透明度，0–100%（默认 50%） |

### 颜色优先级与重置

列表显示色块和颜色来源。`Default` 表示无边框，`Project` 表示继承项目颜色，`Workspace` 表示单独设置的颜色，优先于项目颜色。

例如，项目设为蓝色，只有一个工作区设为橙色。要恢复蓝色，选择 `Workspace` 后点击 `Reset`。要清除项目共用的蓝色，选择 `Project` 后点击 `Reset`。单独设置的工作区颜色会保留。**重置立即生效。**

## 存储与限制

颜色按工作区或项目 ID 保存在 Paseo 主机上。连接到同一主机的设备共享颜色，已打开的窗口无需重新加载即可更新。使用同一主机的所有人看到的颜色相同。不同主机之间不会同步。移除插件会删除保存在主机上的颜色。

每个浏览器还会在 localStorage 中保留一份副本，因此主机离线时仍可显示边框。保存和 Reset 需要连接主机。从 v0.3.2 或更早版本升级后，设备首次连接时会将已有颜色添加到主机。如果同一工作区或项目在主机上已有颜色，则使用主机的颜色。

Paseo 的网址结构或 DOM 变更可能影响显示。

## 命令行与本地安装

只需选择一种安装方式。本地安装时，解压 ZIP，在包含 `paseo-plugin.json` 的文件夹中打开 PowerShell。安装后请保留该文件夹。无需执行 npm install 或构建。

### 通过 GitHub 安装

```powershell
paseo plugin install github:akikuno/paseo-hueframe
```

### 从本地文件夹安装

```powershell
paseo plugin install .
```

### 查看状态、重新加载本地更改、禁用或移除

- `paseo plugin ls paseo-hueframe`
- `paseo plugin reload paseo-hueframe`
- `paseo plugin disable paseo-hueframe`
- `paseo plugin remove paseo-hueframe`

## 测试

使用 Node.js 24 运行模拟测试。可选的 Python 浏览器测试需要 Playwright 和 Chromium，也使用模拟的 Paseo API。

```text
node tests/client.mjs
python tests/browser.py
```

使用 Paseo 0.21.6 构建，并在 Windows 的 Chrome 浏览器中使用模拟的 Paseo 环境进行测试。已确认插件可在 Windows 上启动。尚未在 Windows、macOS 或 Linux 桌面应用中验证界面显示。

---

本插件受 John Papa 的 [Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock) 启发，独立开发，与两个项目均无隶属关系，也未获其官方背书。
