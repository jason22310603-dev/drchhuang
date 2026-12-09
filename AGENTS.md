# drchhuang.com 維護指南

## 網站與設計

網站位於 drchhuang-venus-v2/，採用靜態 HTML、共用 style.css、favicon.svg 及 images/。首頁、about/、articles/、privacy/ 與五篇衛教草稿各自以 index.html 提供服務。保留既有尾斜線網址、頁內錨點、繁體中文、維納斯主視覺、品牌圖示與既有色票。共用導覽與頁尾分散在各頁，修改時逐頁核對。保留鍵盤跳至主內容連結、圖片替代文字及 reduced-motion 設定。

## Workers 與部署邊界

根目錄 wrangler.jsonc 指定 Worker drchhuang、compatibility_date 2026-12-10、assets.directory 為點號、not_found_handling 為 404-page。網站檔案實際在下一層。以此設定從 repo 根目錄直接部署，根路徑和絕對資源路徑會對不到檔案。合併前另行修正資產目錄為 ./drchhuang-venus-v2，或在有預覽證據時採用等效配置。現有 .assetsignore 未排除 AGENTS.md，應先確認部署清單只含公開資產。保留 _headers 與 404.html 在資產根目錄。

## 醫療衛教與搜尋

每篇先直接回答讀者問題，再交代適用對象、限制、風險、替代方案及資料來源。確認引用原文支持對應主張。AI 草稿保留可見草稿標記與 noindex,follow，醫師實際審閱後才署名並標示真實審閱日期。逐案核對醫材適應症、資格與執業資訊。涉及招徠或療效宣傳時依現行臺灣醫療法第 84–86 條審核；醫師為醫療機構廣告以其執業登記機構為限。勿保證療效、虛構案例或揭露可識別病人資訊。參考 https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0020021 。

保留每頁獨立 title、description、單一主標題及指向正式網址的 canonical。核准收錄後才同步更新文章頁、列表、robots meta 與 sitemap.xml。保留 robots.txt 對 OAI-SearchBot 與 GPTBot 的個別政策。首頁 Person、WebSite 及介紹頁 ProfilePage 的人物身分應一致；結構化資料只反映頁面可見且已核實的內容。醫療文章核定後可補作者、審閱者、日期與文獻，勿臆測搜尋或 AI 引用成效。

## 維護與驗收

從最新 main 建立工作分支，限制差異於任務範圍。用 Wrangler 本機預覽或非正式環境確認 /、/about/、/articles/、/privacy/、文章、CSS、圖片、robots.txt、sitemap.xml 均回應正確內容，未知路徑回應 404，並核對 _headers 三項標頭。檢查站內連結及錨點、XML 與 JSON-LD 語法、canonical 與 sitemap 的一致性。以 320、390、768px 與桌面寬度檢查導覽、長標題、圖片、橫向溢出與鍵盤焦點。PR 列出測試環境、結果與未驗證項目；由站主審核合併。部署後將 Cloudflare 部署紀錄的 commit 與合併版本對照，並複測正式網址；異常時以已驗證版本回復。
