# Input format

kinetic-skill takes one short line, or a few short lines, of Chinese or English.

## From the command line

```bash
node bin/kinetic-skill.js render --text "把一句话做成会动的字" --style rise --size vertical --out out/
node bin/kinetic-skill.js render --text "Make one line move" --style slam --size square --out out/en
```

`--text` may contain a newline, or the two characters `\n`, to split a few lines.

## From a text file

```text
先看见问题
再把名字交给他们
```

```bash
node bin/kinetic-skill.js render examples/zh-lines.txt --style column --size vertical --out out/zh-lines
```

## Limits

- At most 6 lines
- At most 120 characters
- Blank lines are ignored
- The renderer wraps Chinese with punctuation rules: a line does not start with `，。！？、；：` and does not end with `「『《（`

## Styles

`rise`, `slam`, `typewriter`, `column`, `wipe`, `stamp`, `cascade`, `echo`, or `all`.

## Sizes

| Id | Pixels |
| --- | --- |
| `vertical` | 1080×1920 |
| `horizontal` | 1920×1080 |
| `square` | 1080×1080 |

## Outputs

Each render writes:

- `kinetic.mp4` — H.264, yuv420p, `+faststart`, plays inline
- `kinetic.gif` — looping GIF for a README
- `poster.png` — the finished hold frame
- `manifest.json` — style, size, and layout notes
