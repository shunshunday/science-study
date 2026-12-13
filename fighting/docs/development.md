# ソースガイドと開発用テスト

プロジェクトのルートで `.\build.cmd` を実行してからテストを開始します。

## 構成

| 場所 | 担当 |
| --- | --- |
| src/main.cpp ・ run.h | 初期化、入力、描画ループ、フレーム制御、PNG 保存 |
| src/battle.h | 固定刻みの飛行、AI、判定、作戦進行、エフェクト、崩壊カメラ |
| src/mesh.h ・ variants.inl ・ finish.inl ・ fortress.inl ・ geology.inl ・ dockyards.inl | 独自の機体、艦、要塞、小惑星、格納庫 |
| src/clearance.h ・ routing.inl | 大型艦の形状に沿う距離場、航行時の回避、カメラの遮蔽判定 |
| src/front.inl ・ regent.inl ・ fixtures.inl | 土星の船団、指揮要塞、艦の外装と可動構造 |
| src/wing.inl | 僚機の指示、編隊、索敵 |
| src/wake.inl ・ cover.inl ・ coverTest.h | 航跡の連続描画、遮蔽判定、自動迂回と専用テスト |
| src/motion.h ・ motionTest.h ・ photo.inl | フレーム間の姿勢補間、描画周期のテスト、写真の構図 |
| src/replay.h ・ take.inl ・ replayTest.h | 直前10秒の記録、独立したシーンでの再生、時刻操作と撮影対象の切替、元の状態との照合 |
| src/bridge.inl ・ instruments.inl | 操縦席のモニターと操作部、3D目標の描画 |
| src/renderer.h ・ shaders.h ・ optics.h ・ volume.h ・ fields.h | GPU 描画、MSAA、陰影、発光、被写界深度 |
| src/ui.h ・ app.h ・ gallery.inl ・ tour.inl | 和文 UI、画面遷移、記録、機体図鑑 |
| src/audio.h ・ media.cpp | PCM サンプル再生、音量、定位、音楽の移行 |
| src/qa.h ・ test.h ・ performance.inl ・ timings.h ・ soak.h | 入力試験、作戦検証、実時間テスト、GPU 区間計測 |
| src/cinema.h ・ reel.h ・ encore.h | トレーラー用のカット、カメラ、ノーカット飛行の入力、固定フレーム撮影、音声ミックス |
| tools/ | テクスチャ、文字、音、アイコンを制作した補助プログラム |

## テストを再実行する

開発ビルドで Perihelion.exe に次の引数を渡します。各テストは同じ game.log を更新するので、並行実行せず一つずつ結果を確認してください。
`--test` などが出力する画像は build/tests に入ります。作戦テストは実入力に近い簡易自動操縦であり、あらゆる遊び方の証明ではありません。

| 引数 | 内容 |
| --- | --- |
| --smoke | 入力と画面遷移、再出撃、勝敗、計測の開始と中止を検査 |
| --validate | 4 作戦 × 3 機 × 4 条件を 120 Hz で実行 |
| --front 1920 1080 | 土星の発進から離脱、編隊指示、補修あり・なしの比較 |
| --test | 4作戦と無限迎撃を実行し進行中の画像を出力 |
| --pages 1920 1080 | 日本語 UI、図鑑、各操縦席、フォトモードの確認 |
| --inspect 2560 1440 | 複数の視点で機体を単独撮影 |
| --photographs 3840 2160 | 全4宙域で演出カットを計16枚撮影 |
| --departures 1920 1080 | 4作戦の発艦・跳躍シーンの描画確認 |
| --liveries 1600 900 | 自機3種と塗装4パターンの確認 |
| --effects 1920 1080 | 被弾、パルス、計器画面の確認 |
| --wing 1920 1080 | 僚機の追従、指示、距離の検証 |
| --dockbench 3840 2160 | 火星の発艦時に描画順序を変えて比較 |
| --sortie 3840 2160 3 3 | 4作戦を各々発艦から終了まで。末尾の数値は画質と視点（0・1・2 で固定、3 で順次切替）。GPU の描画完了間隔を計測。非表示、音声なし |
| --paced 2560 1440 2 | ウィンドウを表示し、リプレイ記録を有効にした上限144 fpsの通常ループで21秒間計測。末尾の2はHIGH、3はULTRA |
| --measure 2560 1440 2 | ウィンドウを表示し、ゲーム内の性能テストを自動実行。末尾の 2 は HIGH、3 は ULTRA |
| --bench 3840 2160 3 1550 204 | 非表示ウィンドウ、音声なし。幅、高さ、画質、計測フレーム数、AI 数の順 |
| --profile 3840 2160 3 1150 204 | 同条件で描画区間に GPU タイムスタンプを挿入 |
| --tour 1280 720 | 観戦モードの4宙域 × 5視点の動作と画像を確認 |
| --cover 1440 810 | 母艦、岩、軌道環の外周と開口部それぞれの遮蔽と追尾補助の検査 |
| --endurance 1440 810 | 無限迎撃戦で10分相当の負荷試験。自機は無敵、動作は120Hz、描画は0.5秒ごと |
| --playback 1600 900 | 4宙域で144Hzと120Hzの間を切り替えながら時刻を戻して状態を照合。自機、僚機、敵機、旗艦、母艦を撮影し、再生後の状態を確認 |
| --smooth 1440 810 | 8段階の描画周期で飛行位置の連続性を検査。4作戦の発艦中と戦闘中、合計48枚の構図を保存 |
| --quick | 初回の地球戦を3つの条件で各12回、144 Hz で実行 |
| --audit 640 360 | 予告編のカメラと演出編隊から大型艦までの距離を全3Dフレームで検査 |
| --story 1280 720 | 予告編の各秒から 1 フレームずつ書き出す |
| --recap 1440 810 | リプレイ映像の撮影テスト。毎秒1枚の画像と音声ミックスを書き出し、戦闘終了時の記録を検証 |
| --rehearsal 1440 810 | ノーカット映像の事前確認。1.5秒ごとに画像を保存 |

```powershell
Start-Process -WindowStyle Hidden -FilePath (Resolve-Path build/dev/Perihelion.exe) -ArgumentList '--validate' -Wait
Get-Content build/dev/game.log -Tail 3
```

## ビルドの仕組み

`build.cmd` は Visual Studio の x64 ツールを探し、GLFW 3.4、GLM 1.0.1、miniaudio 0.11.22 を取得します。ダウンロードには Windows 付属の curl.exe、展開には tar.exe、SHA-256 の照合には Windows PowerShell を使います。ダウンロード先とハッシュ値は [dependencies.cmd](../tools/dependencies.cmd) にあります。

`build/cache` に検証済みの3ファイルが残っていればオフラインでも再ビルドできます。ハッシュが異なる場合はビルドを中止します。ネットワークから取得できない環境では、スクリプトに記載したファイル名で同じ配布物をキャッシュに配置してください。

ビルドは毎回ソースをコンパイルし、`data` の素材とライセンス表示を実行ファイルの隣にコピーします。開発用と配布用のオブジェクトは `build/obj` 内で分かれています。配布ビルドで利用できる検査用オプションは `--smoke` だけです。

## 映像を収録する

開発ビルドの直後に、プロジェクトのルートから PowerShell 7 で一つずつ実行します。FFmpeg、ffprobe、H.264 NVENC に対応する GPU と十分な空き容量が必要です。収録には同じシーンとカメラ制御を使います。動画と作業ファイルは `build` の下に生成され、再実行すると更新されます。

| コマンド | 内容 |
| --- | --- |
| `.\tools\finishfilm.ps1` | 48秒の予告編を4KとフルHDで出力し、デコードとフレーム数を検査 |
| `.\tools\playfilm.ps1` | タイトルから地球戦の作戦報告までを自動操縦で収録 |
| `.\tools\encore.ps1` | 地球戦のリプレイとスロー再生を収録 |

## 素材を更新する

通常のビルドには生成済みの画像、文字アトラス、音声を使います。素材を作り直す場合は、ルートから Python で次のツールを実行します。素材ファイルに上書きするので、変更点は `git diff` と `git status` で確認してください。

- `python tools/assets.py fonts` はソースに含まれる文字を抽出してアトラスを更新します。NotoSansJP-VF.ttf を Windows の Fonts フォルダに用意するか、環境変数 `NOTO_SANS_JP` でフォントの場所を指定します。Oxanium は同梱しています。
- `python tools/stencils.py` は機体塗装、`python tools/assets.py material field` は装甲パネルとノイズのテクスチャを再生成します。
- `tools/sa.py` は Stable Audio 3 のプロンプトとシードを収録しています。対応するモデルと Python 環境を別途用意した上で `python tools/sa.py music` と `python tools/sa.py sfx` を実行します。オフラインモードでモデルを読み、候補を `sounds` に保存します。選定した候補の編集には `python tools/assets.py audio` を使います。

画像と音声の加工には Pillow、NumPy、SciPy、SoundFile を使います。モデルの重みと選定前の音声は含みません。
