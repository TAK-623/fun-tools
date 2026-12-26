# おもしろ道具箱

役には立たないけれど、ちょっと笑える道具を置く場所です。1つの道具を1ページ（`docs/<名前>/`）にします。

https://tak-623.github.io/fun-tools/

- 入力した内容は外に送らず、画面の中だけで処理する
- 外部のライブラリは使わず、HTML・CSS・JavaScript だけで動く
- `docs/common/`：全ページ共通の色・部品
- `main` に push すると、`.github/workflows/pages.yml` が `docs/` を GitHub Pages に公開する（Settings → Pages → Source は GitHub Actions）
