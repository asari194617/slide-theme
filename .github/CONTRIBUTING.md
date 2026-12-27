# コントリビューションガイド

不具合や改善案を投稿する前に、[既存の Issue](https://github.com/asari194617/slide-theme/issues) を確認してください。脆弱性の報告方法は [セキュリティポリシー](SECURITY.md) に記載しています。やり取りには [行動規範](CODE_OF_CONDUCT.md) が適用されます。

1. `main` を起点に作業ブランチと別の worktree を作ります。
2. Node.js 24 と npm 11 で `npm ci` を実行します。変更後に `npm run build` でデモをビルドします。
3. スライドの表示に関わる変更では、下記の表示検査を実行してから、画像を確認してください。
4. `git commit -S` でコミットに GPG 署名し、`main` 宛ての Pull Request を作ります。変更の目的と確認結果を記載し、見た目が変わる場合は変更箇所が分かる画像を添えます。

テーマを変更する際は [AGENTS.md](../AGENTS.md) のレイアウトと素材のルールを参照してください。

## 表示と配布物の検査

```sh
npx playwright install chromium
npm run check:slides
npm run check:package
```

表示検査はデモと `examples/*/slides.md` をビルドし、Slidev が認識した全ページを Chromium で16:9表示します。見出しの折り返しと右上の英字との衝突、画像の読み込みと表示範囲、rows の2組、bubbles の6項目と文字のはみ出しを調べます。検出器の確認には `tests/fixtures/invalid` の資料を使います。配布物の検査では `npm pack` で作った tarball を一時ディレクトリのプロジェクトにインストールし、レイアウト、コンポーネントの現行名と互換名、フォント、スタイルを確認します。間接依存の解決にはリポジトリのロックファイルを起点として使います。CI の配布物検査では、`npm ci` が取得したパッケージをキャッシュからインストールします。

PR の **Slide checks** では、失敗した資料、ページ番号、理由をログとアノテーションに表示します。**slide-checks** アーティファクトを展開して `index.html` を開くと、全ページの縮小画像と差分が見られます。同じ Chromium で描画した PR の比較元とページ番号ごとに照合します。写真の角丸などの描画の丸め差を抑えるため、Pixelmatch のしきい値は 0.02 です。しきい値を超えた差分はレビュー用に表示します。

ローカルの一覧は `.slide-checks/index.html` です。画像差分も確認する場合は、比較元の worktree で `npm ci` を実行し、作業中の worktree から `npm run check:slides -- --base /path/to/base-worktree` を実行します。
