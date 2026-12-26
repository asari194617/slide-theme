---
theme: ../
lang: ja
htmlAttrs:
  lang: ja
layout: cover
chapter: asari / Tech Talk
en: Release Engineering
title: 小さくリリースする
---

# 小さくリリースする

---
layout: overview
chapter: 01 変更を追う
heading: デプロイ前後を比較する
en: Signals
---

変更の影響を確かめるために、応答時間とエラー率を追います。

::diagram::

<AsariFlow :sources="[['CodeXml','アプリ'],['Database','データベース']]" :results="[['Monitor','応答時間','遅いリクエストの傾向を見る'],['Sparkles','エラー率','失敗した割合を集計する']]" />

---
layout: split
chapter: 02 段階的な公開
heading: 最初の対象を絞る
en: Canary
---

まず、リクエストの **10%** を新版に送ります。

残りの90%は旧版で処理します。

::right::

<AsariPhoto fit="contain" src="/canary.svg" alt="10個の丸のうち1個だけを青で示した図" />

---
layout: gallery
chapter: 02 段階的な公開
heading: 新版の割合を増やす
en: Rollout
---

<AsariPhoto fit="contain" src="/canary.svg" caption="10%" />
<AsariPhoto fit="contain" src="/half.svg" caption="50%" />
<AsariPhoto fit="contain" src="/full.svg" caption="100%" />

---
layout: rows
chapter: 03 判断基準
heading: 次の段階に進めるか
en: Checks
---

<AsariRow icon="Monitor" label="応答時間">

- 旧版と新版の分布を比べる
- 遅くなった処理を調べる

</AsariRow>

<AsariRow icon="CodeXml" label="エラー率">

- バージョン別に失敗率を比べる
- 新しい例外の有無を確認する

</AsariRow>

---
layout: default
chapter: 03 判断基準
heading: 異常を検知したら
en: Rollback
---

## 公開を止める

新版への振り分けを止め、旧版に戻します。

## 回復を確かめる

切り戻しの前後で応答時間とエラー率を比較します。

---
layout: bubbles
chapter: 04 まとめ
heading: リリースの前に決めておくこと
en: Checklist
---

- 対象ユーザー
- 観測する指標
- 観測時間
- 中止条件
- 復旧手順
- 判断する人

---
layout: closing
---

# ありがとうございました！
