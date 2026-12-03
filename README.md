# Skytaxi 公司網站

雲天新能源科技股份有限公司（Skytaxi）網站原始檔。推送到 `main` 分支後，Cloudflare Pages 會自動部署。

## 結構

| 資料夾 | 網址 | Cloudflare Pages 專案 | 說明 |
|---|---|---|---|
| `www/` | https://www.skytaxi.com.tw 、 https://skytaxi.com.tw | 建置輸出目錄 `www` | 公司官網（首頁＝新版）、虎頭埤纜車網站、營運動態模擬 |
| `review/` | https://review.skytaxi.com.tw | 建置輸出目錄 `review` | 虎頭埤纜車 BOT 審查資料區 |

兩個站目前都受 Cloudflare Access 保護（Email 驗證碼登入），名單在 Cloudflare Zero Trust → Access controls → Applications。

## 新增頁面

1. 在對應資料夾下建立新目錄，例如 `www/新頁面/index.html`（單一 HTML 檔，圖片放同目錄下）。
2. 在入口頁加上連結：公開區改 `www/index.html`（官網首頁）頁尾「探索」欄；審查區改 `review/index.html` 的對應分組。
3. 執行 `python3 tools/add_home.py`：所有頁面（含首頁）左下角加上全站共用導覽（隱藏式：平時只留半透明小圓鈕，滑鼠移上或點按才展開「← 返回」＋目前所在區＋官網／資料版／形象版／審查資料區／專案管理；可重複執行，並會移除舊的版本切換選單）。
4. 提交並推送到 `main`，Cloudflare 會在數分鐘內自動上線。

## Cloudflare 專案

- `skytaxi-site`（輸出 `www`）→ skytaxi.com.tw、www.skytaxi.com.tw
- `skytaxi-site-review`（輸出 `review`）→ review.skytaxi.com.tw
- 舊的手動上傳專案 `skytaxi-www`、`skytaxi-review` 已不再使用。

## 注意

- `review/_headers` 與 `review/robots.txt` 讓審查區不被搜尋引擎收錄，請保留。
- 單一檔案上限 25 MB（Cloudflare Pages 限制）。

## 審查資料區目錄（2026-11-27 改版）
- `review/index.html` 為唯一目錄，由 `tools/build_index.py` 產生（四類現行版 16 項＋最終資料總覽、歷史版本、原始檔下載）。
- 縮圖在 `review/thumbs/`，以 `thumbs.py` 擷取。
- `review/m/index.html` 只做轉址到 `../`。
- 新增項目：在 build_index.py 的 SECTIONS 或 ARCHIVE 加一列後重新產生。

## 照片級效果圖庫（www/gallery）

新批次的原生 PNG 歸檔解壓後執行 `python3 tools/build_gallery.py <archive 資料夾>`（同圖號自動取最新版次，產生全尺寸 JPEG、縮圖與 data.js），再執行 `python3 tools/add_home.py` 後提交推送。

## 動態簡報（www/deck）
- 原始投影片在 `tools/deck/hutoupi-showcase/`（`deck.json`、`deck.css`、`slides/<id>.html`，與 Claude 簡報同一格式）。
- 修改後執行 `python3 tools/build_deck.py` 產生 `www/deck/index.html`（單一 HTML），再執行 `python3 tools/add_home.py` 後提交推送。
- 播放：← → 換頁、F 全螢幕、O 總覽、N 講稿；網址 `#slide-N` 可直接跳頁。

## 官網版本整併（2026-12-02）
- 官網首頁 `www/index.html` 即新版（樣式與圖片放在 `www/v2/`：`v2.css`、`v2.js`、`img/`）；虎頭埤專案頁在 `/v2/hutoupi/`。
- `/v2/` 以 `_redirects` 301 轉回 `/`。
- 舊「資料版」首頁移到 `/classic/`，「形象版」維持 `/brand/`；兩者保留但不放主選單，只從頁尾與左下角版本切換進入。
- 圖示 `favicon.svg`、`favicon.png`、`apple-touch-icon.png` 放在 `www/` 根目錄。
