# コントリビューションガイド

不具合や改善案を投稿する前に、[既存の Issue](https://github.com/asari194617/slide-theme/issues) を確認してください。脆弱性の報告方法は [セキュリティポリシー](SECURITY.md) に記載しています。やり取りには [行動規範](CODE_OF_CONDUCT.md) が適用されます。

1. `main` を起点に作業ブランチと別の worktree を作ります。
2. Node.js 24 と npm 11 で `npm ci` を実行します。変更後に `npm run build` でデモをビルドします。
3. スライドの表示に関わる変更では `npm run dev` を実行し、`demo/slides.md` の全8レイアウトを16:9で開きます。見出しの衝突、意図しない画像の欠け、円からの文字のはみ出しを確認してください。
4. `git commit -S` でコミットに GPG 署名し、`main` 宛ての Pull Request を作ります。変更の目的と確認結果を記載し、見た目が変わる場合は変更箇所が分かる画像を添えます。

テーマを変更する際は [AGENTS.md](../AGENTS.md) のレイアウトと素材のルールを参照してください。
