# 啵嗨 BOHI

水果氣泡飲的商品網站，中英雙語。BOHI 是虛構品牌，不會收款或出貨，標示和產地都是示範內容。

- 往下滑換五種口味，畫面跟著捲動位置走；滑完接著看產品資訊
- 3D 鋁罐可以左右拖曳旋轉，點一下會「啵」一聲打開
- 風味與喝法、罐身標示、原料與製程、口味比較、購買方案、上市倒數、品牌故事、常見問題
- 自己配 6 / 12 / 18 罐箱，選配送時間、寫卡片、看預覽
- 箱子內容和 Email 只存在瀏覽器的 localStorage

不用安裝或編譯，但要用網頁伺服器開（直接點兩下 `index.html` 不能跑）：`python -m http.server`

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 頁面結構 |
| `content.js` | 商品、價格、所有文字、照片來源。改內容只要動這裡 |
| `app.js` | 捲動、箱子、結帳預覽 |
| `can3d.js` | 3D 罐子、燈光、水珠 |
| `style.css` | 樣式，顏色由目前口味決定 |
| `img/` | 去背水果、產地照片、3D 罐子的靜態圖 |

換成 Firebase：只要改 `app.js` 的 `Store`。
使用 three.js（jsDelivr）、Bagel Fat One 和 Chiron GoRound TC（Google Fonts）。

## 照片來源

都來自 Wikimedia Commons，經過去背、裁切和調色。

- [Lychee (লিচু) of Rajshahi, Bangladesh, by Nakib Ahmed.jpg](https://commons.wikimedia.org/wiki/File:Lychee_(%E0%A6%B2%E0%A6%BF%E0%A6%9A%E0%A7%81)_of_Rajshahi,_Bangladesh,_by_Nakib_Ahmed.jpg)，Nakib Ahmed，CC BY 3.0
- [Red Rose Petals (4386388455).jpg](https://commons.wikimedia.org/wiki/File:Red_Rose_Petals_(4386388455).jpg)，THOR，CC BY 2.0
- [包装の巨峰、横須賀.jpg](https://commons.wikimedia.org/wiki/File:%E5%8C%85%E8%A3%85%E3%81%AE%E5%B7%A8%E5%B3%B0%E3%80%81%E6%A8%AA%E9%A0%88%E8%B3%80.jpg)，作者不詳，CC0
- [Peach oolong tea.jpg](https://commons.wikimedia.org/wiki/File:Peach_oolong_tea.jpg)，Fumikas Sagisavas，CC0
- [Ripe lemon, sliced in half, on a marble table (cropped).jpg](https://commons.wikimedia.org/wiki/File:Ripe_lemon,_sliced_in_half,_on_a_marble_table_(cropped).jpg)，GiftedGirI，CC0
- [Umeboshi 20101209 a.jpg](https://commons.wikimedia.org/wiki/File:Umeboshi_20101209_a.jpg)，Batholith (talk)，Public domain
- [Umeboshi 20101209 b.jpg](https://commons.wikimedia.org/wiki/File:Umeboshi_20101209_b.jpg)，Batholith (talk)，Public domain
- [Plums drying on the street in Motoazabu.jpg](https://commons.wikimedia.org/wiki/File:Plums_drying_on_the_street_in_Motoazabu.jpg)，Syced，CC0
- [White-Peaches-Bunch.jpg](https://commons.wikimedia.org/wiki/File:White-Peaches-Bunch.jpg)，Evan-Amos，CC0
- [Yuzuandmandarine.JPG](https://commons.wikimedia.org/wiki/File:Yuzuandmandarine.JPG)，Mycomp at Romanian Wikipedia，Public domain
- [Ice Cube (22699287466).jpg](https://commons.wikimedia.org/wiki/File:Ice_Cube_(22699287466).jpg)，Helen Penjam，CC BY 2.0
- [Close Up View Of Sodium Chloride Crystals.jpg](https://commons.wikimedia.org/wiki/File:Close_Up_View_Of_Sodium_Chloride_Crystals.jpg)，Photograph by the NASA Expedition 6 crew，Public domain
