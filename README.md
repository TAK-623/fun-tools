# おもしろ道具箱

役には立たないけれど、ちょっと笑える道具を置く場所です。1つの道具を1ページ（`docs/<名前>/`）にします。

https://tak-623.github.io/fun-tools/

| 道具 | フォルダ | 内容 |
| --- | --- | --- |
| 人生の実況中継 | `docs/jikkyo/` | 小さなできごとを、大勝負のように実況して読み上げる |
| どうでもいい賞状 | `docs/shojo/` | ささいなことを立派な賞状でほめ、画像で保存する |
| 自分の取扱説明書 | `docs/torisetsu/` | 10の質問に答えると、家電のような自分の説明書ができる |

- 入力した内容は外に送らず、画面の中だけで処理する
- 外部のライブラリは使わず、HTML・CSS・JavaScript だけで動く
- `docs/common/`：全ページ共通の色・部品。`words.js` は「したこと」を「〜た」の形にそろえる処理、`paper.js` は縦書きと画像の保存
- CSS・JS の URL の `__V__` は、公開するときにコミットIDへ置き換わる
- `main` に push すると、`.github/workflows/pages.yml` が `docs/` を GitHub Pages に公開する（Settings → Pages → Source は GitHub Actions）
