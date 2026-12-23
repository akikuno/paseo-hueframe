# HueFrame for Paseo

[English](./README.md) · [日本語](./README.ja.md) · [简体中文](./README.zh-CN.md) · **繁體中文（台灣）** · [한국어](./README.ko.md) · [Tiếng Việt](./README.vi.md)

v0.4.0 · Desktop / Web · 需要 Paseo 0.21.6 或更新版本

為各個工作區或專案設定不同顏色的外框或橫線，方便辨識同時開啟的視窗。佈景主題和系統標題列維持不變。不支援 Android 和 iOS。

![以珊瑚色、黃色和薄荷色外框區分三個工作區](./assets/overview-en.png)

## 安裝與更新

在「設定 → 外掛程式」中啟用外掛程式，選擇從來源安裝，貼上下列識別碼。

```text
github:akikuno/paseo-hueframe
```

從 v0.2.0 或更早版本移轉時，請先停用 paseo-peacock，再使用上述識別碼安裝 HueFrame。在相同的瀏覽器設定檔及來源下，已儲存的顏色會匯入一次。後續更新請執行以下指令。

```powershell
paseo plugin update paseo-hueframe
```

## 從設定變更顏色

1. 開啟「設定 → 外掛程式 → HueFrame」。在 `Workspace colors` 中輸入工作區、專案或分支名稱來搜尋。`Current` 表示目前或最近開啟的工作區。
2. 按一下該列或 `Change color`。先在 `Apply to` 選擇套用範圍。選擇 `Project` 可設定專案共用色，選擇 `Workspace` 則只會變更所選工作區的顏色。
3. 按一下色票、使用選色器、輸入十六進位色碼（例如 `#3B82F6`），或按 `Random` 隨機選色。調整時可即時預覽外框。
4. 按 `Save` 儲存。按 `Cancel` 或 Esc 可放棄尚未儲存的變更。

![HueFrame 色彩設定與四種外框樣式](./assets/detail-en.png)

### 快速鍵

開啟工作區後按 ⌘K（macOS）或 Ctrl+K（Windows 和 Linux），搜尋 `HueFrame` 並選取下列指令。

`HueFrame: Change Workspace or Project Color`

### 調整外框

| 選項 | 說明 |
|---|---|
| `Style` | `Border`（四邊，預設）、`Top bar`（上方）、`Bottom bar`（下方）、`Top + bottom`（上下兩邊） |
| `Width` | 線條粗細 1–12 px（預設 3 px） |
| `Active` | 使用中視窗的不透明度，1–100%（預設 100%） |
| `Inactive` | 非使用中視窗的不透明度，0–100%（預設 50%） |

### 顏色優先順序與重設

清單會顯示色票與顏色來源。`Default` 表示沒有外框，`Project` 表示沿用專案顏色，`Workspace` 表示該工作區有優先套用的個別設定。

例如，將專案設為藍色，只有一個工作區設為橘色。若要恢復藍色，請選取 `Workspace` 再按 `Reset`。若要移除專案共用的藍色，請選取 `Project` 再按 `Reset`。各工作區的個別設定會保留。**重設會立即生效。**

## 儲存方式與限制

顏色依工作區或專案 ID 儲存在 Paseo 主機上。連線至同一主機的裝置會共用顏色，已開啟的視窗無須重新載入即可更新。使用同一主機的所有人看到的顏色相同。不同主機之間不會同步。移除外掛程式會刪除儲存在主機上的顏色。

每個瀏覽器也會在 localStorage 保留一份副本，因此主機離線時仍可顯示邊框。儲存和 Reset 需要連線至主機。從 v0.3.2 或更早版本升級後，裝置首次連線時會將既有顏色加入主機。如果同一工作區或專案在主機上已有顏色，則使用主機的顏色。

Paseo 的網址結構或 DOM 若有變動，可能影響顯示。

## 命令列與本機安裝

選擇一種安裝方式即可。若要從本機安裝，請解壓縮 ZIP，在含有 `paseo-plugin.json` 的資料夾中開啟 PowerShell。安裝後請保留該資料夾。不必執行 npm install 或建置。

### 透過 GitHub 安裝

```powershell
paseo plugin install github:akikuno/paseo-hueframe
```

### 從本機資料夾安裝

```powershell
paseo plugin install .
```

### 查看狀態、重新載入本機變更、停用或移除

- `paseo plugin ls paseo-hueframe`
- `paseo plugin reload paseo-hueframe`
- `paseo plugin disable paseo-hueframe`
- `paseo plugin remove paseo-hueframe`

## 測試

使用 Node.js 24 執行模擬測試。另可使用 Python 執行瀏覽器測試，須安裝 Playwright 和 Chromium，並同樣使用模擬的 Paseo API。

```text
node tests/client.mjs
python tests/browser.py
```

使用 Paseo 0.21.6 建置，並在 Windows 的 Chrome 瀏覽器中使用模擬的 Paseo 環境測試。已確認外掛程式可在 Windows 上啟動。尚未在 Windows、macOS 或 Linux 桌面應用程式中驗證畫面顯示。

---

本外掛程式的靈感來自 John Papa 的 [Peacock for Visual Studio Code](https://github.com/johnpapa/vscode-peacock)，由開發者獨立製作，與兩個專案均無隸屬關係，也未獲官方背書。
