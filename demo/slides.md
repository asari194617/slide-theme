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

<!--
架空のサービスを例に、最初は小さく公開し、様子を見て対象を広げる手順を紹介します。
最後に、問題が起きたときの判断と切り戻しまで確認します。
-->

---
layout: overview
chapter: 01 変更を追う
heading: デプロイ前後を比較する
en: Signals
---

変更の影響を確かめるために、公開の前後で\
応答時間とエラー率の推移を追います。

::diagram::

<FlowDiagram :sources="[['app-window','アプリ'],['Database','データベース']]" :results="[['chart-line','応答時間','遅いリクエストの傾向を見る'],['triangle-alert','エラー率','失敗した割合を集計する']]" />

<!--
公開前に、普段の応答時間とエラー率を記録します。公開後も同じ方法で計測し、通常の変動に収まっているかを確かめます。
-->

---
layout: split
chapter: 02 段階的な公開
heading: 最初の対象を絞る
en: Canary
---

まず、リクエストの **10%** を新版に送ります。

残りの90%は旧版で処理します。

::right::

<PhotoCard fit="contain" src="/canary.svg" alt="10個の丸のうち1個だけを青で示した図" />

<!--
図の青い丸が新版に送るリクエストです。この例では10%で始めます。
実際の割合は、問題が起きたときに対応できる範囲と、判断に必要なデータ量を考えて決めます。
-->

---
layout: gallery
chapter: 02 検証環境
heading: 検証スペースと共用設備
en: Equipment
---

<PhotoCard src="/lounge.webp" alt="クッションとひざ掛けのあるソファ" caption="休憩スペース" />
<PhotoCard src="/workshop.webp" alt="作業机に並ぶモニター" :caption="'動作確認用のPC\n外部モニター'" caption-position="top" />
<EquipmentGrid :labels="['電子レンジ', 'ポット', '冷蔵庫', '給水機']" :icons="['microwave', 'waves', 'refrigerator', 'droplet']">
  <PhotoCard src="/equipment.webp" alt="ラックのそばに置いたケースとケーブル" caption="予備機材" />
</EquipmentGrid>

<!--
公開の範囲を広げる前に、検証に使う端末と作業環境を紹介します。
右の4つのタイルには設備名を、下の写真には予備機材の置き場所を載せています。
-->

---
layout: photo
chapter: 02 検証環境
heading: 検証スペースの全景
en: Workspace
photo: /workshop.webp
alt: 複数のモニターとテスト機材が並ぶ作業机
descriptionPosition: top
---

複数の端末で動作を確認し、確認した環境を記録します。

<!--
写真を見る前に、ここで何を検証するのかを伝えます。
端末の種類や画面の大きさを変えながら、同じ操作を試すと説明します。
-->

---
layout: photo
chapter: 02 検証環境
heading: 起動後の動作を確かめる
en: Startup
photo: /workshop.webp
alt: 複数のモニターとテスト機材が並ぶ作業机
descriptionPosition: bottom
---

起動、ログイン、主要画面への移動を順番に試します。

<!--
先に作業環境を見せてから、試す操作を説明します。
まずは利用者が最初に通る手順を一通り確認します。
-->

---
layout: photo
chapter: 02 検証環境
heading: 違いが出た画面を記録する
en: Evidence
photo: /workshop.webp
alt: 複数のモニターとテスト機材が並ぶ作業机
descriptionPosition: left
---

環境によって表示が変わったら、画面と再現手順を残します。

<!--
画面を保存するときは、端末、ブラウザー、使った版も一緒に記録します。
担当者が同じ条件で再確認できることを基準にします。
-->

---
layout: photo
chapter: 02 検証環境
heading: 次の担当者へ引き継ぐ
en: Handoff
photo: /workshop.webp
alt: 複数のモニターとテスト機材が並ぶ作業机
descriptionPosition: right
---

確認した項目と、次に試す操作を担当者に共有します。

<!--
誰が続けて確認するかを明確にします。
ここから、検証結果を見て公開範囲を広げられるか判断する話に移ります。
-->

---
layout: rows
chapter: 03 判断基準
heading: 次の段階に進めるか
en: Checks
---

<FeatureRow icon="Timer" label="応答時間">

- 旧版と新版の分布を比べる
- 遅くなった処理を調べる

</FeatureRow>

<FeatureRow icon="circle-alert" label="エラー率">

- バージョン別に失敗率を比べる
- 新しい例外の有無を確認する

</FeatureRow>

<!--
平均値だけで判断せず、一部の処理が極端に遅くなっていないかも見ます。
エラーが増えたときは、新版に偏っているか、新しい例外が出ていないかを確認します。
-->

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

<!--
切り戻した時刻を記録して、応答時間とエラー率が通常の範囲に戻ったことを確かめます。
復旧の確認を終えてから、原因の調査と次回の公開準備に進みます。
-->

---
layout: bubbles
chapter: 04 まとめ
heading: リリースの前に決めておくこと
en: Checklist
---

- 最初に公開する<br>ユーザー
- 応答時間と<br>エラー率
- 影響を観測する<br>時間
- 公開を中止する<br>条件
- 元の版に戻す<br>手順
- 公開の進行を<br>判断する人

<!--
公開を始める前に、担当者同士でこの6項目を確認します。
特に、誰がどの条件で公開を止めるかを先に合意しておくと、対応が遅れにくくなります。
-->

---
layout: closing
photo: /workshop.webp
---

# ありがとうございました！

<!--
小さく始め、観測して、進むか戻すかを判断する流れを振り返ります。
質問があれば、公開範囲や中止条件の決め方から受け付けます。
-->
