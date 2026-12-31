# WhatsMusic

為猜歌網站 **[耳熟能詳 (songla.codegi.org)](https://songla.codegi.org/)** 自動加上 **Spotify ↗** 與 **YouTube ↗** 完整歌曲連結（保留原本的 Apple Music 連結）。

## 功能特色

- 支援結算畫面 **「這局的歌」** 清單（`#res-list`）
- 支援每題作答後的 **揭曉區塊**（`#reveal`）
- 自動整理歌名與歌手（自動過濾年份與「出自動畫／戲劇《…》」前綴，提升 Spotify / YouTube 搜尋準確度）
- 針對 Android 手機螢幕加大點擊範圍，點擊 `Spotify ↗` 可直接喚起 Spotify App

## Android 手機安裝（最快方式）

直接用手機開啟安裝頁：**https://redkfc.github.io/WhatsMusic/**

### 方法一：全自動（推薦，Edge / Firefox + Tampermonkey）
1. 在 Android 的 **Microsoft Edge** 或 **Firefox** 安裝 **Tampermonkey** 擴充功能。
2. 點擊直接安裝腳本：
   - [一鍵安裝 `songla-spotify-youtube.user.js`](https://raw.githubusercontent.com/RedKFC/WhatsMusic/main/songla-spotify-youtube.user.js)

### 方法二：免裝 App（Android Chrome 書籤小工具）
1. 開啟 https://redkfc.github.io/WhatsMusic/ 點「**一鍵複製書籤程式碼**」。
2. 在 Chrome 把 `songla.codegi.org` 加入書籤，編輯該書籤名稱為 `加Spotify`、網址改成剛複製的程式碼。
3. 停在 `songla.codegi.org` 頁面時，點網址列輸入 `加Spotify` 並點擊下方跳出的 ★ 書籤即可。

## 電腦瀏覽器

- **Tampermonkey / Violentmonkey**：直接開啟 [songla-spotify-youtube.user.js](https://raw.githubusercontent.com/RedKFC/WhatsMusic/main/songla-spotify-youtube.user.js) 安裝。
- **Chrome / Edge 擴充功能**：下載本專案後，到擴充功能頁面開啟「開發人員模式」→「載入未封裝項目」選擇 `chrome-extension/` 資料夾。
