# HueFrame for Paseo

[English](./README.md) · **日本語** · [简体中文](./README.zh-CN.md) · [繁體中文（台灣）](./README.zh-TW.md) · [한국어](./README.ko.md) · [Tiếng Việt](./README.vi.md)

v0.4.1 · Desktop / Web · Paseo 0.21.6以上

ワークスペースやプロジェクトごとに枠線の色を変えて、複数のウィンドウを見分けられます。テーマやOSのタイトルバーは変わりません。AndroidとiOSは非対応です。

![サンゴ色、黄色、ミント色の枠で区別した3つのワークスペース](./assets/overview-en.png)

## インストールと更新

「設定」→「プラグイン」でプラグイン機能を有効にし、「ソースからインストール」に次の文字列を貼り付けます。

```text
github:akikuno/paseo-hueframe
```

v0.2.0以前から移行する場合は、paseo-peacock を無効にし、上記の識別子で HueFrame をインストールしてください。同じブラウザプロファイルとオリジンでは、保存済みの色を初回に引き継ぎます。以降の更新には次のコマンドを使います。

```powershell
paseo plugin update paseo-hueframe
```

## 設定画面から色を変える

1. 「設定」→「プラグイン」→「HueFrame」を開きます。`Workspace colors`でワークスペース名、プロジェクト名、ブランチ名を検索できます。`Current`は現在または直前に開いたワークスペースです。
2. 対象の行か`Change color`を押します。最初に`Apply to`で、プロジェクト全体に適用する場合は`Project`、このワークスペースだけに適用する場合は`Workspace`を選びます。
3. 色見本やカラーピッカーで色を選ぶと、枠線をプレビューできます。`#3B82F6`のようなカラーコードの入力や、`Random`によるランダム指定もできます。
4. `Save`で保存します。`Cancel`またはEscキーで未保存の変更を破棄します。

![HueFrameの色設定と4種類の枠線スタイル](./assets/detail-en.png)

### ショートカット

ワークスペースを開いた状態でmacOSでは⌘K、Windows・LinuxではCtrl＋Kを押し、`HueFrame`を検索して次のコマンドを選びます。

`HueFrame: Change Workspace or Project Color`

### 枠線の調整

| 項目 | 設定内容 |
|---|---|
| `Style` | `Border`（四辺、初期設定）、`Top bar`（上）、`Bottom bar`（下）、`Top + bottom`（上下） |
| `Width` | 線の太さ。1〜12px（初期値3px） |
| `Active` | アクティブ時の不透明度。1〜100%（初期値100%） |
| `Inactive` | 非アクティブ時の不透明度。0〜100%（初期値50%） |

### 色の優先順位と元に戻す方法

一覧には色見本と設定元が表示されます。`Default`は枠線なし、`Project`はプロジェクト共通の色、`Workspace`は共通の色より優先される個別の色です。

例えば、プロジェクト全体を青にして、一つのワークスペースだけオレンジにしたとします。青に戻すには`Workspace`を選んで`Reset`を押します。共通の青を解除するには`Project`を選んで`Reset`を押します。個別の色は残ります。 **Resetは押した直後に反映されます。**

## 保存と制約

配色はワークスペースIDまたはプロジェクトIDごとにPaseoのホストへ保存します。同じホストに接続する端末で共有し、開いているウィンドウには再読み込みなしで反映されます。同じホストを使う全員が同じ配色になります。異なるホストの間では同期しません。プラグインを削除すると、ホストに保存した配色も削除されます。

各ブラウザのlocalStorageにもコピーを残すため、ホストに接続できない間も枠線を表示できます。保存とResetにはホストへの接続が必要です。v0.3.2以前から更新した端末では、初回接続時に既存の配色をホストへ追加します。同じワークスペースまたはプロジェクトの色がホストにもある場合は、ホストの色を優先します。

PaseoのURLやDOMの変更により表示に影響が出る場合があります。

## CLIとローカルからのインストール

導入方法は一つだけ選びます。ローカルから導入する場合はZIPを展開し、`paseo-plugin.json`のあるフォルダーでPowerShellを開きます。導入後もフォルダーは残してください。npm installやビルドは不要です。

### GitHubから導入

```powershell
paseo plugin install github:akikuno/paseo-hueframe
```

### ローカルフォルダーから導入

```powershell
paseo plugin install .
```

### 状態確認、ローカルの変更の再読み込み、無効化、削除

- `paseo plugin ls paseo-hueframe`
- `paseo plugin reload paseo-hueframe`
- `paseo plugin disable paseo-hueframe`
- `paseo plugin remove paseo-hueframe`

## 検証

模擬テストはNode.js 24で実行します。任意のPythonブラウザテストにはPlaywrightとChromiumが必要です。こちらもPaseoのAPIを模擬しています。

```text
node tests/client.mjs
python tests/browser.py
```

Paseo 0.21.6でビルドし、Windows上のChromeでPaseoの模擬環境を使ってテストしました。Windowsではプラグインの起動も確認しています。デスクトップ版の画面表示はWindows・macOS・Linuxとも未確認です。

---

John Papa氏の[Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock)に着想を得て独自に実装した非公式プラグインです。PeacockおよびPaseoの開発元とは提携していません。
