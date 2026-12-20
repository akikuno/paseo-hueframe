# Paseo Peacock

v0.1.3 preview · Windows desktop / Web · Paseo 0.21.6以上を対象

Paseoのワークスペースやプロジェクトを、ウィンドウ内側の枠線で区別します。本文やテーマの配色は維持します。Windows標準のタイトルバーは変更しません。

Paseo Peacockは、John Papa氏の[Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock)に着想を得て、Paseo向けに独自に実装した非公式プラグインです。PeacockおよびPaseoの開発元とは提携していません。

Paseo Peacock is an independent plugin inspired by John Papa’s Peacock for Visual Studio Code. It is not affiliated with or endorsed by either project.

## GitHubからインストール

PaseoのSettings → Pluginsでプラグイン機能を有効にし、インストール元に次の文字列を貼り付けます。

```text
github:akikuno/paseo-peacock
```

CLIを使う場合は、Paseoのデーモンが動作するPCで次のコマンドを実行します。

```powershell
paseo plugin install github:akikuno/paseo-peacock
paseo plugin ls paseo-peacock
```

更新するには `paseo plugin update paseo-peacock` を実行します。GitHubからのインストールとローカルからのインストールはどちらか一方を選んでください。

## ローカルからインストール（任意）

Paseoのデーモンが動作するPCにZIPを展開し、paseo-plugin.jsonのあるpaseo-peacockフォルダーでPowerShellを開きます。プラグイン機能を有効にしてから実行してください。

```powershell
paseo plugin install .
paseo plugin ls paseo-peacock
```

プラグイン本体にnpm installやビルドは不要です。展開先はインストール後も残してください。更新が反映されないときはpaseo plugin reload paseo-peacockを実行し、Paseoの画面を再読み込みしてください。

## 操作

1. 「設定」→「プラグイン」→「Paseo Peacock」を開き、Workspace colorsの一覧で対象の行またはChange colorを押します。プロジェクト名、ワークスペース名、ブランチ名で検索できます。現在または直前に開いたワークスペースを先頭に表示します。
2. Apply toでWorkspaceまたはProjectを選びます。プロジェクトに属さない場合はWorkspaceのみ選択できます。
3. 色見本、カラーピッカー、#RRGGBB、Randomのいずれかで色を選びます。
4. Styleで四辺、上、下、上下を選びます。Widthは1〜12px、ActiveとInactiveはフォーカス時と非フォーカス時の不透明度です。
5. Saveで保存、CancelまたはEscで破棄、Resetで選択中の単位の設定をすぐに削除します。

一覧の色見本とカラーコードが現在の設定です。Defaultは未設定、Projectはプロジェクトから継承、Workspaceは個別指定を示します。作業中はCtrl＋KでPeacockを検索し、Peacock: Change Workspace or Project Colorからも同じ画面を開けます。

ワークスペース指定がプロジェクト指定に優先します。プロジェクト色に戻すにはWorkspaceを選んでResetします。設定がないときは無色です。同じワークスペースを複数のウィンドウで開くと同じ色になります。

## 保存と制約

配色はホストIDとワークスペースIDまたはプロジェクトIDを組み合わせ、クライアントのlocalStorageに保存します。同一オリジン・同一プロファイルの画面間で共有します。別PCや別ブラウザには同期しません。プロジェクト色があるときはPaseoから所属を取得します。接続できない場合、その色が反映されないことがあります。

デスクトップとWebの画面URLおよびDOMを利用しています。画面遷移は約180msごとに確認します。Paseoの仕様変更で動作しなくなる場合があります。AndroidとiOSには表示しません。無効化すると枠線は消え、保存済み設定は残ります。

```powershell
paseo plugin disable paseo-peacock
paseo plugin remove paseo-peacock
```

## 検証

Node.js 24で `node tests/client.mjs` を実行します。PaseoとDOMを模擬したテストです。ブラウザ用のテストはPython環境にPlaywrightとChromiumを導入し、`python tests/browser.py` で実行します。こちらもPaseoのAPIは模擬しています。

実機確認では2つのウィンドウに別の色を設定し、切り替え、再起動、最大化、端のクリック、無効化を確認してください。Paseo 0.21.6のコンパイラでビルドし、生成したclientBundleでも模擬テストを実施済みです。Windows実機では未検証です。
