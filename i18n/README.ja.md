<div align="center">

<img src="https://cdn.jsdelivr.net/gh/kwy404/breakhound@main/assets/mascot.svg" alt="虫眼鏡を持った探偵ブラッドハウンド、breakhound のマスコット Sniff" width="160">

# breakhound

**あらゆる JavaScript パッケージに向けるだけ。バグを嗅ぎ出します。**

[![npm version](https://img.shields.io/npm/v/breakhound.svg)](https://www.npmjs.com/package/breakhound)
[![CI](https://github.com/kwy404/breakhound/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/breakhound/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/kwy404/breakhound/blob/main/LICENSE)

[English](https://github.com/kwy404/breakhound/blob/main/README.md) | [Português (Brasil)](https://github.com/kwy404/breakhound/blob/main/i18n/README.pt-BR.md) | [Español](https://github.com/kwy404/breakhound/blob/main/i18n/README.es.md) | 日本語

[Web サイトとライブデモ](https://kwy404.github.io/breakhound/ja/) · [ガイド](https://kwy404.github.io/breakhound/ja/guides.html) · [npm](https://www.npmjs.com/package/breakhound)

</div>

breakhound はライブラリの TypeScript 宣言を読み取り、エクスポートされたすべての関数にエッジケースの入力(タイムゾーン、1970 年より前の日付、絵文字、`-0`、`NaN` など)を渡します。各呼び出しはタイムアウト付きの子プロセスで実行し、実在のライブラリがよく破ってしまういくつかのルールを検査します。見つかった問題には、最小の再現コードと、そのまま貼り付けられる Vitest のテストが付きます。

## クイックスタート

```bash
npx breakhound date-fns          # npm のパッケージ
npx breakhound ./path/to/my-lib  # ローカルのフォルダ
npx breakhound                   # カレントフォルダのパッケージ
```

便利なオプション:

```bash
npx breakhound my-lib --fail-on high            # high の検出があれば終了コード 1 で終了
npx breakhound my-lib --json --output report.json
npx breakhound my-lib --only 'format*' --rules nan-leak,roundtrip
```

すべてのオプションは `npx breakhound --help` で確認できます。`--jsn` のようなタイプミスには「もしかして」のヒントが出ます。`--zones` の不明なタイムゾーン(`America/New_Yrok`)や、どのエクスポート関数にも一致しない `--only` のパターンでも同じです。`--seed` は 0 以上の整数、`--max-calls` と `--timeout` は 1 以上の整数を受け付けます。

## 2 つのバージョンを比較する

レポートを保存し、次の実行のベースラインとして渡します。breakhound は新しく見つかった問題と修正された問題を一覧にし、`--fail-on` は新しい問題だけを数えます。

```bash
npx breakhound my-lib@1 --json --output v1.json
npx breakhound my-lib@2 --baseline v1.json --fail-on high
```

`--baseline last` は、`.breakhound/report.json` に保存された前回の実行と比較します。[Web サイト](https://kwy404.github.io/breakhound/ja/#try)には、ブラウザで動く小さなデモもあります。1 つの関数の 2 つのバージョンを貼り付けると、結果が異なるすべての入力が分かります。

## チェック内容

| ルール | 壊れるもの |
| --- | --- |
| `lone-surrogate-output` | 絵文字やアストラル文字が途中で切れる |
| `timezone-dependent` | `TZ` を変えると、同じ入力で結果が変わる |
| `unexpected-crash` | 型が許す値で `TypeError` が投げられる |
| `nan-leak` | 有限の入力から `NaN` が出る |
| `roundtrip` | `decode(encode(x))` が `x` にならない |
| `not-idempotent` | `normalize(normalize(x))` が `normalize(x)` と異なる |
| `negative-zero-sign` | `-0.5` がマイナス記号なしで出力される |
| `nondeterministic` | 同じ呼び出しが異なる結果を返す |

入力は、JavaScript のエッジケースのカタログである [edgegoat](https://kwy404.github.io/edgegoat/) から取得します。breakhound には TypeScript 宣言(パッケージに含まれる `.d.ts` ファイル、または `@types`)が必要です。ない場合は、分かりやすいメッセージを出して停止します。

見つかった問題には、次のようなテストが付きます。

```ts
import { expect, test } from 'vitest';
import { formatFixed } from 'buggy-lib';

test("formatFixed keeps the sign of -0.5", () => {
  expect(formatFixed(-0.5)).not.toBe(formatFixed(0.5));
});
```

## CI で使う

```yaml
- run: npm ci --ignore-scripts
- run: npx breakhound . --fail-on high
```

GitHub Actions の中では、breakhound はアノテーションとジョブのサマリーも出力します。[GitHub Actions ガイド](https://kwy404.github.io/breakhound/ja/automated-testing-in-github-actions.html)を参照してください。

## 安全性

breakhound は、スキャンする**コードを実行します**。信頼できるコードに対して実行するか、コンテナの中で実行してください。npm のインストールには `--ignore-scripts` を使い、各呼び出しはタイムアウト付きの子プロセスで実行されます。この分離は、ハングやクラッシュで実行全体が止まるのを防ぐためのもので、セキュリティサンドボックスではありません。

## ルールの由来

各ルールは、Alexandre Kohler がオープンソースで修正したバグが元になっています。たとえば [github/relative-time-element#384](https://github.com/github/relative-time-element/pull/384)(タイムゾーン)、[google/budoux#1411](https://github.com/google/budoux/pull/1411)(分割されたサロゲートペア)、[mozilla/pdf.js#22017](https://github.com/mozilla/pdf.js/pull/22017)(消えたマイナス記号)です。

## kwy404 のその他のプロジェクト

- [graphemely](https://kwy404.github.io/graphemely/): 書記素を正しく扱う文字列ユーティリティ。
- [edgegoat](https://kwy404.github.io/edgegoat/): JavaScript のテスト用エッジケース入力。
- [vueleap](https://kwy404.github.io/vueleap/): コマンド 1 つで Vue 2 から Vue 3 へ移行。
- [numberparrot](https://kwy404.github.io/numberparrot/): ローカライズされた数値や通貨の文字列を解析。
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): 素の HTML のための小さなリアクティブ属性。
- [glyphfox](https://kwy404.github.io/glyphfox/): アニメーションとスマートな状態を備えたアイコン。
- [Monsoon](https://kwy404.github.io/monsoon/): ビルド不要のユーティリティファースト CSS。
- [cookieowl](https://kwy404.github.io/cookieowl/): 同意を得るまでトラッカーをブロックする、LGPD と GDPR 対応の Cookie 同意バナー。
- [installkite](https://kwy404.github.io/installkite/): Web サイトをインストール可能にし、オフラインでも動くようにする。
- [a11ymedic](https://kwy404.github.io/a11ymedic/): 各問題とその修正方法を説明するアクセシビリティチェッカー。
- [fontsketch](https://kwy404.github.io/fontsketch/): 手書き文字をブラウザ上でフォントに変換。
- [kastor](https://kwy404.github.io/kastor/): 多くのデータベースに対応する TypeScript ORM。

## 作者

作者は Alexandre Kohler です([GitHub](https://github.com/kwy404)、[LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/))。

[Web サイト](https://kwy404.github.io/breakhound/ja/)は英語、ポルトガル語、スペイン語、日本語で読めます。[Monsoon](https://kwy404.github.io/monsoon/)、[Voodoo.js](https://kwy404.github.io/Voodoo.js/)、[glyphfox](https://kwy404.github.io/glyphfox/) で作られています。

## ライセンス

[MIT](https://github.com/kwy404/breakhound/blob/main/LICENSE). Copyright (c) Alexandre Kohler
