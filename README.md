# Yoru no Neko

What does a cat get up to while the humans sleep? This prototype pairs an interactive orange-tabby paper-puppet rig with a short nighttime game where you set the scene and photograph what happens.

人間が眠ったあとの猫の秘密を、茶トラの紙人形リグと一晩の隠し撮りで描く試作。

![The orange tabby walks, rolls onto its back, and looks up in the live rig](media/demo.gif)

## Run

From this folder, run:

```sh
node server.mjs
```

- [Paper-puppet rig](http://127.0.0.1:8793/) — click the buttons to walk (**歩く**), look up (**見上げる**), roll (**ごろん**), push a fish (**魚を押し込む**), or freeze (**固まる**).
- [One-night game](http://127.0.0.1:8793/night/) — pick a prop and optionally write a rumor, then press **おやすみ**. Take up to six photos during the night and save your favorite to the in-game album at dawn.

## How it works

The Canvas 2D rig builds the cat from layered sprites with JSON-defined pivots and joint limits. Both demos share the cat sprites, including alternate expressions and a separate roll pose. The nighttime game matches Japanese keywords locally, and the album stays in the browser. The server uses Node.js built-ins and serves static files.

## License

Code is licensed under the [MIT License](LICENSE). The artwork, image assets, and demo GIF are all rights reserved. Project by **kenshin9345q**. Artwork includes AI-generated sprites and backgrounds.
