# slide-theme

日本語の発表に使える [Slidev](https://sli.dev/) テーマです。章名と見出しを左上に、短い装飾英字を右上に配置します。16:9 のスライドに合わせて、9種類のレイアウトを用意しています。

[![表紙、図解、写真、設備ギャラリーなど9種類のレイアウトを斜めに並べたプレビュー](demo/readme-preview.webp)](demo/slides.md)

## サンプルを起動する

Node.js 24 と npm 11 を使用します。

```sh
git clone https://github.com/asari194617/slide-theme.git
cd slide-theme
npm ci
npm run dev
```

ターミナルに表示された URL で [デモ](demo/slides.md) を開けます。URL の末尾に `/presenter` を付けると、全12枚のプレゼンターノートを読めます。画像は `demo/public` に置きます。静的サイトを生成するときは `npm run build` を実行します。出力先は `dist` です。

## 発表の作成例

| 作成例 | 内容 |
| --- | --- |
| [傘を借りられる入口へ](examples/umbrella-share/slides.md) | 企画提案をフロー図とチェックリストで紹介 |
| [最初の一歩が伝わる README](examples/readme-workshop/slides.md) | 勉強会で修正前後の文例を比べ、演習を案内 |
| [読書会を振り返る](examples/library-report/slides.md) | 活動報告で申込と参加の数字を比較し、次回の対応を共有 |
| [共同作業スペースを案内する](examples/workspace-tour/slides.md) | 写真の上下左右に説明を配置し、設備ギャラリーと Lucide アイコンで利用手順を案内 |

このリポジトリをクローンし、`npm ci` の後で、たとえば `npm exec -- slidev examples/umbrella-share/slides.md` を実行すると表示できます。テーマを npm でインストールした場合、作成例はパッケージに含まれません。

## 自分のSlidevプロジェクトで使う

Git が入った環境で、発表用プロジェクトのディレクトリから実行します。npm レジストリへのテーマの公開は不要です。

```sh
npm install github:asari194617/slide-theme
```

新規プロジェクトでは Node.js 22.22.0 以降を使い、先に `npm init -y` と `npm install -D @slidev/cli@54.0.0 vue@3` を実行します。次の内容を slides.md に保存し、`npx slidev slides.md` で起動します。

```md
---
theme: slide-theme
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

テーマをローカルで試す場合は、このリポジトリで `npm pack` を実行し、発表用プロジェクトで `npm install /path/to/slide-theme-1.0.0.tgz` を実行してください。

Slidev 54 では Monaco やエクスポートなどの機能は必要に応じて追加します。[Slidev 54 のリリースノート](https://github.com/slidevjs/slidev/releases/tag/v54.0.0)

### 既存の `theme: asari` を使う

すでに導入済みのプロジェクトでは、`package.json` の依存名 `slidev-theme-asari` をそのまま使えます。Slidev はこの名前でテーマを見つけるため、スライドの `theme: asari` もそのままで動きます。

旧設定のスライドを新規プロジェクトに持ち込む場合は、発表用プロジェクトで同じテーマを旧名でインストールします。

```sh
npm install -D slidev-theme-asari@github:asari194617/slide-theme
```

### Slidev CLI 53.5.2 を使い続ける場合

Slidev CLI 53.5.2 をインストールすると、PptxGenJS 4.0.1 経由で脆弱性のある `image-size` 1.2.1 が入ります。発表用プロジェクトで次のコマンドを実行して修正版を使います。npm はインストール先の `package.json` にある `overrides` を適用します。

```sh
npm pkg set 'overrides[pptxgenjs@4.0.1].image-size=^2.4.0'
npm install -D @slidev/cli@53.5.2 vue@3 github:asari194617/slide-theme
npm audit
```

この構成では、Monaco Editor 0.58.0 に同梱される DOMPurify 3.4.17 の警告が残ります。[DOMPurify のアドバイザリ 1](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j)、[DOMPurify のアドバイザリ 2](https://github.com/advisories/GHSA-qm7q-q8h9-jg8q)

## レイアウト一覧

本文のページでは `chapter` に章名、`heading` に見出し、`en` に短い装飾英字を指定します。読み上げが必要な情報は、見出しか本文に含めてください。各レイアウトの使用例は [デモ](demo/slides.md) に上から順に載せています。

従来の `Asari` 接頭辞付きのタグも、互換名として使えます。

| layout | 用途 | 書き方 |
| --- | --- | --- |
| cover | 表紙 | 本文の # にタイトル、chapter に発表者、en に副題 |
| overview | 図解 | リード文の後の ::diagram:: に FlowDiagram |
| split | 左右比較 | 左は本文、::right:: 以降が右側 |
| gallery | 写真と設備の一覧 | PhotoCard を3点、または PhotoCard を2点と EquipmentGrid |
| photo | 写真と説明 | photo に画像のパス、本文に説明、descriptionPosition に説明の位置 |
| rows | 2項目の比較 | FeatureRow を2組、各組に箇条書き |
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

<PhotoCard src="/system.svg" fit="contain" alt="システム構成図" />
```

`PhotoCard` は既定で画像を枠いっぱいに表示します。図の全体を見せる場合は `fit="contain"`、画像が伝える内容は `alt` に指定します。装飾画像やキャプションで同じ内容が伝わる画像には `alt=""` を指定します。

### 写真の周りに説明を置く

`photo` レイアウトでは、本文が写真に添える説明になります。`descriptionPosition` に `top`、`bottom`、`left`、`right` を指定できます。既定は `top` です。写真全体を見せたいときは `fit: contain` を指定します。

```md
---
layout: photo
chapter: 02 検証環境
heading: 検証スペースの全景
en: Workspace
photo: /workshop.webp
alt: 複数のモニターとテスト機材が並ぶ作業机
descriptionPosition: left
---

複数の端末で動作を確認し、確認した環境を記録します。
```

### 写真と設備タイルを並べる

デモの「検証スペースと共用設備」では、写真2枚と設備タイル4枚、その下の横長写真を `gallery` に並べています。写真の内側に文字を重ねるには `caption` を指定します。`caption-position` で `top`、`bottom`、`left`、`right` を選べます。既定は `bottom` です。

```md
<PhotoCard src="/lounge.webp" alt="クッションとひざ掛けのあるソファ" caption="休憩スペース" />
<PhotoCard src="/workshop.webp" alt="作業机に並ぶモニター" caption="動作確認用のPC" caption-position="top" />
<EquipmentGrid :labels="['電子レンジ', 'ポット', '冷蔵庫', '給水機']" :icons="['microwave', 'waves', 'refrigerator', 'droplet']">
  <PhotoCard src="/equipment.webp" alt="ラックのそばに置いたケースとケーブル" caption="予備機材" />
</EquipmentGrid>
```

### Lucide アイコンを使う

[Lucide のアイコン一覧](https://lucide.dev/icons/)から名前を選べます。`book-open` と `BookOpen` のどちらの形式にも対応します。`SlideIcon` はスライドの本文にも直接置けます。アイコン単体で意味を伝える場合は `label` を指定します。

```md
<SlideIcon name="book-open" :size="32" label="資料を読む" />
```

- `FeatureRow` は `icon` にアイコン名、`label` に見出しを指定します。
- `FlowDiagram` は `sources` に `[アイコン名, 名前]`、`results` に `[アイコン名, 名前, 説明]` をそれぞれ2件渡します。
- `EquipmentGrid` は `labels` と同じ順で `icons` を指定します。省略すると既定の設備アイコンが付きます。

## カスタマイズ

[styles/tokens.css](styles/tokens.css) に配色と基本寸法、[styles/index.css](styles/index.css) にレイアウトのスタイルがあります。論理サイズは960×540、左右の余白は48px、上下は32pxです。色は #1155CC と #F1FAFF を基調にしています。本文は Inter と Noto Sans JP、装飾英字は Fugaz One です。フォントは npm 依存に含まれます。右上の装飾英字は `--asari-display` で色、`--asari-display-size` でサイズを指定できます。写真の角丸は `--asari-radius` と `--asari-gallery-radius` で調整できます。

表紙の装飾は [SlideDecoration.vue](components/SlideDecoration.vue)、本文の共通ヘッダーは [SlideFrame.vue](components/SlideFrame.vue) から調整できます。変更後は `npm run build` と画面表示の両方を確認してください。
