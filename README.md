# MW4 ソウルメイト用メモ v3

仲間内向けの非公式攻略サイト。武器別おすすめカスタムとモード別攻略の2画面。
パチンコ風の派手な配色。点滅や自動アニメーションは使っていません。

- 37武器を掲載。うち30武器に4構成ずつ、計120カスタム候補。
- 通常おすすめ30構成はすべてApexなし。Apex採用構成は別タブ。
- ランチャー4種・近接2種はアタッチメントのない固定装備として用途を掲載。
- JAK 12は公式発表済みですが、個別部品名の資料が不足するため準備中。
- モード別攻略はTDM、ドミネーション、インフレーション、DMZ（PvE/PvP）の4種×4案。

## Windowsで確認
ZIPを別フォルダに展開し、START-WINDOWS.batをダブルクリック。
http://localhost:8002/ を開きます（Pythonが必要）。旧版は8001であり、別ポートなので混同しません。

手動起動：`py -m http.server 8002`。

## GitHub Pages
公開範囲に注意してください。通常のGitHub PagesはURLを知っている仲間だけに限定する認証を備えたサイトではありません。
公開する場合はindex.htmlがルートになるよう展開した中身を新規リポジトリに登録し、Settings → Pages → Deploy from a branch → main / (root) → Save。
今回の版は外部公開していません。

## 更新手順
- 武器・カスタム: data/weapons.json
- アタッチメント: data/attachments.json
- モード・装備案: data/modes.json、data/mode-groups.json
- 出典: data/sources.json
- UI: index.html, modes.html, js/app.js, css/style.css
- 検査: `python tools/validate.py`、`node tools/render-test.cjs`、`node --check js/app.js`

## データの注意
2026-12-03確認。新規20武器はInfil掲載のMP・Warzone構成、公式ローンチ情報、Apex装備制限を参照。公開ロードアウトの資料時点は主に11月。公式枠との相違があるCronen Squall・PPSh-41のMP構成は、確認済み別構成の部品に置換。その他の特化案は同武器の公開部品を使用した編集提案。Apex名に資料間差異があるAxionは公式ローンチ名を採用。
12月2日以降の全構成性能、実機装備可否、日本語部品名は未検証。点数の新規推測は行わず、出典リンクを保持。
