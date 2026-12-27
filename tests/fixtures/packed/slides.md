---
theme: slide-theme
layout: cover
chapter: 配布テスト
en: Pack test
---

# 配布パッケージを確認する

<SlideDecoration data-smoke="SlideDecoration" />
<AsariArt data-smoke="AsariArt" />

---
layout: overview
heading: 図解
en: Flow
---

::diagram::

<FlowDiagram data-smoke="FlowDiagram" :sources="[['Database', 'Current']]" />
<AsariFlow data-smoke="AsariFlow" :sources="[['Database', 'Legacy']]" />

---
layout: split
heading: 比較
en: Split
---

<SlideIcon data-smoke="SlideIcon" name="Timer" />
<AsariIcon data-smoke="AsariIcon" name="Timer" />

::right::

<PhotoCard data-smoke="PhotoCard" src="/sample.svg" alt="Current photo" />

---
layout: gallery
heading: 写真
en: Gallery
---

<AsariPhoto data-smoke="AsariPhoto" src="/sample.svg" alt="Legacy photo" />
<EquipmentGrid data-smoke="EquipmentGrid" :labels="['Current']" />
<AsariTiles data-smoke="AsariTiles" :labels="['Legacy']" />

---
layout: photo
heading: 写真と説明
en: Photo
photo: /sample.svg
alt: Sample photo
---

日本語の説明

---
layout: rows
heading: ２項目
en: Rows
---

<FeatureRow data-smoke="FeatureRow" icon="Timer" label="Current">Current row</FeatureRow>
<AsariRow data-smoke="AsariRow" icon="Timer" label="Legacy">Legacy row</AsariRow>

---
layout: default
heading: 本文
en: Text
---

日本語 and Latin

---
layout: bubbles
heading: 円
en: Bubbles
---

- One
- Two
- Three
- Four
- Five
- Six

---
layout: closing
---

# おわり

---
layout: none
heading: フレーム
en: Frame
---

<SlideFrame data-smoke="SlideFrame">Current frame</SlideFrame>

---
layout: none
heading: 互換フレーム
en: Frame
---

<AsariFrame data-smoke="AsariFrame">Legacy frame</AsariFrame>
