# Nations, Please

歴史上の勢力・同盟と旅券を照合する、世界史風の入国審査ブラウザゲームです。

## ゲームの URL
https://ant2357.github.io/nations-please/

## 起動方法

```bash
npm install
npm run dev
```

表示されたローカル URL（通常は `http://localhost:5173/nations-please/`）をブラウザで開きます。

本番用ビルドと確認は次のとおりです。

```bash
npm run build
npm run preview
```

## データの編集

- 国家・政体の追加や期間の修正は `src/data/polities.json` で行います。
- 陣営の説明は `src/data/factions.json` で管理します。
- 通達の日付・条件は `src/data/rules.json` で変更します。
- 陣営所属と歴史的属性は `{ id, startYear, endYear }` の期間付きデータです。判定は通達の `scenarioYear` 時点で行います。
- 年は紀元前を負の整数（例：紀元前27年は `-27`）、西暦を正の整数で保存します。歴史上の「年0」は使いません。

## ゲーム上の簡略化

実際の国家・政体の成立や消滅は、王朝交代、政体変更、亡命政府、占領などにより一つの年で厳密に切り分けられない場合があります。本作ではゲームの審査ルールに合わせ、代表的な政体・期間を簡略化して登録しています。旅券の様式・有効期間・氏名はゲーム用の架空設定です。歴史上の人物や実際のパスポート制度を再現するものではありません。
