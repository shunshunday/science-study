# PERIHELION　近日点

地球低軌道から土星の環まで、僚機とともに最大205機の艦隊戦を飛ぶ、Windows向けのシングルプレイ3Dゲームです。C++20 と OpenGL 4.5 で実装しています。

[操作ガイド](docs/controls-ja.txt) ・ [ソースの構成とテスト](docs/development.md) ・ [MIT License](LICENSE) ・ [素材とクレジット](NOTICE.txt)

## 最初の出撃

1. Windows x64 に Visual Studio 2022 または Build Tools 2022 の「C++ によるデスクトップ開発」と Windows SDK を用意します。起動には OpenGL 4.5 に対応した GPU とドライバーが必要です。
2. このリポジトリをクローンするか、GitHub の **Code → Download ZIP** から取得して展開します。
3. プロジェクトのルートで次のコマンドを PowerShell から実行します。

```powershell
.\build.cmd release
.\build\release\Perihelion.exe
```

初回のビルドで GLFW、GLM、miniaudio を公式配布元から取得し、[固定した SHA-256](tools/dependencies.cmd) と照合します。以降は `build/cache` を再利用できます。プレイ中はネット接続不要です。実行ファイルと一緒に `data`、`LICENSE`、`licenses`、`NOTICE.txt` を残してください。

タイトル画面で **Enter を2回** 押すと、標準機 KESTREL で地球戦が始まります。Space 長押しで目標を追尾し、左クリックで射撃します。Q で回避、Shift でブースト、C で視点を切り替えます。

## 作戦

| 作戦 | 宙域 | 目標 |
| --- | --- | --- |
| BLUE HOUR | 地球低軌道 | 敵編隊を突破して旗艦の防壁を解除する |
| RED SHIFT | 火星小惑星帯 | 母艦を守りながら救難信号を回収する |
| LAST LIGHT | 木星軌道要塞 | 軌道環をくぐり、動力部を停止させる |
| SABLE LINE | 土星環状戦線 | 4隻の船団を護衛し、指揮要塞を攻略する |
| AFTERBURN | 無限迎撃戦 | 次々に到着する増援を退け、最高得点に挑む |

標準機 KESTREL、高速機 NEEDLE、重装機 HARRIER の3機を最初から選べます。飛行中に **V** を押すと直前10秒をさかのぼり、敵機や僚機から戦闘を見直せます。フォトモードでは **Shift + F12** で操作表示を消した4K画像を保存できます。

## 開発

[ゲーム本体](src/main.cpp) ・ [飛行と戦闘](src/battle.h) ・ [機体モデル](src/mesh.h) ・ [描画](src/renderer.h) ・ [シェーダー](src/shaders.h) ・ [リプレイ](src/replay.h)

```powershell
.\build.cmd
Start-Process -FilePath (Resolve-Path .\build\dev\Perihelion.exe) -ArgumentList '--smoke' -WindowStyle Hidden -Wait
Get-Content .\build\dev\game.log -Tail 3
```

開発ビルドの出力先は `build/dev`、配布ビルドの出力先は `build/release` です。各ビルドのプレイ記録、画面キャプチャ、テスト結果は `build` 以下に保存されます。[開発ガイド](docs/development.md) に個別の動作検証、映像の収録、素材の生成方法をまとめています。

## ライセンスとクレジット

PERIHELION のオリジナルコードは [MIT License](LICENSE) で公開しています。著作権表示とライセンス本文を添えて利用・改変・再配布できます。

惑星と星空は [Solar System Scope](https://www.solarsystemscope.com/textures/) の [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 素材を使用しています。音楽と効果音は Stable Audio 3 で生成し、ゲーム用に編集しました。Powered by Stability AI.

外部ライブラリ、フォント、惑星や星空のテクスチャにはそれぞれのライセンスが適用されます。素材の出典、著作権表示および利用条件は [NOTICE.txt](NOTICE.txt) と [licenses](licenses/) を参照してください。
