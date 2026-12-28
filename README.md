# 啵嗨 BOHI

水果氣泡飲的展示網站，中英雙語。BOHI 是虛構品牌，不會收款或出貨。

- 五種口味：點層架、方向鍵、滾輪或左右滑切換
- 點罐子會「啵」一聲打開
- 自己配 6 / 12 / 18 罐箱，選配送時間、寫卡片、看預覽
- 箱子內容存在瀏覽器的 localStorage

純 HTML、CSS、JavaScript，不用安裝或編譯，打開 `index.html` 就能看。

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 頁面結構 |
| `style.css` | 樣式，顏色由目前口味決定 |
| `app.js` | 商品、文字、插畫、箱子和流程 |

改口味、價格、文案：`app.js` 最上面的 `FLAVOURS` 和 `TEXT`。
換成 Firebase：只要改 `app.js` 的 `Store`。
字型：Bagel Fat One、Chiron GoRound TC（Google Fonts）。
