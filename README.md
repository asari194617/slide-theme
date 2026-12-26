# slidev-theme-asari

日本語の発表に使える [Slidev](https://sli.dev/) テーマです。章名と見出しを左上に、短い英字を右上に配置します。16:9 のスライドに合わせて、8種類のレイアウトを用意しています。

## サンプルを起動する

Node.js 24 と npm 11 を使用します。

```sh
git clone https://github.com/asari194617/slide-theme.git
cd slide-theme
npm ci
npm run dev
```

ターミナルに表示されたURLを開き、[demo/slides.md](demo/slides.md) を編集してください。画像は demo/public に置きます。静的サイトを生成するときは `npm run build` を実行します。出力先は dist です。

## 発表の作成例

| 作成例 | 内容 |
| --- | --- |
| [傘を借りられる入口へ](examples/umbrella-share/slides.md) | 企画提案をフロー図とチェックリストで紹介 |
| [最初の一歩が伝わる README](examples/readme-workshop/slides.md) | 勉強会で修正前後の文例を比べ、演習を案内 |
| [読書会を振り返る](examples/library-report/slides.md) | 活動報告で申込と参加の数字を比較し、次回の対応を共有 |

このリポジトリをクローンし、`npm ci` の後で、たとえば `npm exec -- slidev examples/umbrella-share/slides.md` を実行すると表示できます。テーマを npm でインストールした場合、作成例はパッケージに含まれません。

## 自分のSlidevプロジェクトで使う

Git が入った環境で、発表用プロジェクトのディレクトリから実行します。npm レジストリへのテーマの公開は不要です。

```sh
npm install github:asari194617/slide-theme
```

新規プロジェクトなら先に `npm init -y` と `npm install -D @slidev/cli@53.5.2 vue@3` を実行します。次の内容を slides.md に保存し、`npx slidev slides.md` で起動します。

```md
---
theme: asari
lang: ja
htmlAttrs:
  lang: ja
layout: cover
chapter: asari / Tech Talk
en: Release Engineering
---

# 小さくリリースする

---
layout: default
chapter: 01 リリース設計
heading: 最初の対象を絞る
en: Canary
---

## 段階的な公開

最初はリクエストの **10%** を新版に送ります。
```

テーマをローカルで試す場合は、このリポジトリで `npm pack` を実行し、発表用プロジェクトで `npm install /path/to/slidev-theme-asari-1.0.0.tgz` を実行してください。

### Slidev CLI の依存関係を修正する

Slidev CLI 53.5.2 をインストールすると、PptxGenJS 4.0.1 経由で脆弱性のある `image-size` 1.2.1 が入ります。発表用プロジェクトで次のコマンドを実行して修正版を使います。npm はインストール先の `package.json` にある `overrides` を適用します。

```sh
npm pkg set 'overrides[pptxgenjs@4.0.1].image-size=^2.4.0'
npm install -D @slidev/cli vue github:asari194617/slide-theme
npm audit
```

Monaco Editor 0.58.0 に同梱される DOMPurify 3.4.17 の警告は残ります。DOMPurify だけを上書きしても Monaco 内部のコードは更新されないため、Monaco の修正版を含む Slidev CLI のリリースが必要です。[DOMPurify のアドバイザリ 1](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j)、[DOMPurify のアドバイザリ 2](https://github.com/advisories/GHSA-qm7q-q8h9-jg8q)

## レイアウト一覧

本文のページでは `chapter` に章名、`heading` に見出し、`en` に短い英字を指定します。各レイアウトの使用例は [デモ](demo/slides.md) に上から順に載せています。

| layout | 用途 | 書き方 |
| --- | --- | --- |
| cover | 表紙 | 本文の # にタイトル、chapter に発表者、en に副題 |
| overview | 図解 | リード文の後の ::diagram:: に AsariFlow |
| split | 左右比較 | 左は本文、::right:: 以降が右側 |
| gallery | 画像一覧 | AsariPhoto を3点、または AsariPhoto を2点と AsariTiles |
| rows | 2項目の比較 | AsariRow を2組、各組に箇条書き |
| default | 本文 | ## で小見出し、**太字** で青い強調 |
| bubbles | キーワード | 箇条書き6件を青い円に配置 |
| closing | 結び | # に謝辞。任意の photo に背景画像のパス |

### 画像を右側に配置する

```md
---
layout: split
chapter: 02 設計
heading: システム構成
en: Architecture
---

処理の流れを説明します。

::right::

<AsariPhoto src="/system.svg" fit="contain" alt="システム構成図" />
```

- AsariPhoto は既定で写真を枠いっぱいに切り抜きます。図の全体を見せるには fit="contain" を指定します。caption は任意です。画像が伝える内容を alt に書きます。装飾画像やキャプションだけで同じ内容が伝わる画像には alt="" を指定します。
- AsariRow の icon は HandFist、Sparkles、Monitor、Smile、Ear、CodeXml から選びます。label に見出しを指定します。
- AsariFlow の sources は [アイコン名, 名前] を2件、results は [アイコン名, 名前, 説明] を2件渡します。アイコンは PersonStanding、Dumbbell、Smile、Ear、Monitor、CodeXml、Sparkles、Database に対応します。
- AsariTiles は設備紹介用です。labels に4つの設備名を渡し、下段の写真を子要素に置きます。

## カスタマイズ

[styles/tokens.css](styles/tokens.css) に配色と基本寸法、[styles/index.css](styles/index.css) にレイアウトのスタイルがあります。論理サイズは960×540、左右の余白は48px、上下は32pxです。色は #1155CC と #F1FAFF を基調にしています。本文は Inter と Noto Sans JP、装飾英字は Fugaz One です。フォントは npm 依存に含まれます。

表紙の装飾は [AsariArt.vue](components/AsariArt.vue)、本文の共通ヘッダーは [AsariFrame.vue](components/AsariFrame.vue) から調整できます。変更後は `npm run build` と画面表示の両方を確認してください。
