# Expel Embed Builder

`/embed` builds scripts for the bot's real embed parser. Syntax comes from
`expel` source:

- classic: `src/cogs/config.rs` (`parse_embed_script`)
- Components V2: `src/cogs/automation.rs` (`v2_components`)

Tags are joined with newlines and `$v` separators. The parser ignores text
outside braces, so both `$v`-separated and concatenated tags work.

## Classic tags

| Tag | Meaning |
| --- | --- |
| `{content: ...}` | message text above the embed |
| `{embed}` | marks a classic embed |
| `{title: ...}` / `{url: ...}` | title and title link |
| `{description: ...}` | markdown description |
| `{color: #5865f2}` | left-edge colour; `#000000` means none |
| `{author: Name && icon && link}` | author; link is validated but not rendered |
| `{field: Name && Value && inline}` | up to 25 fields |
| `{footer: Text && icon}` | footer; icon is validated but not rendered |
| `{thumbnail: url}` / `{image: url}` | small / large image |
| `{timestamp}` | current UTC time |
| `{button: link && Label && url && emoji && disabled}` | link buttons |

Newlines are written as `\n`; multi-part tags split on `&&`.

## Components V2 tags

| Tag | Meaning |
| --- | --- |
| `{container: #5865f2 && spoiler}` | one root container (accent optional) |
| `{text: ...}` | Text Display |
| `{section: Text && thumbnailUrl}` | Section with a Thumbnail accessory |
| `{thumbnail: url}` | Section with zero-width text + Thumbnail |
| `{image: url}` | Media Gallery with one image |
| `{separator: large && no-divider}` | Separator |
| `{timestamp}` | current UTC time |
| `{button: ...}` | link button, grouped into rows of five |

## Known parser limits

- A Components V2 message has one root Container; nested Containers cannot be
  expressed by the script parser.
- `{section}` accepts one text block. The builder preview shows the classic
  conversion with up to three blocks, and export splits the extras into Text
  Displays.
- `{image}` creates one gallery per image, so multiple gallery images stack.
- Classic author links and footer icons are accepted but not rendered by the
  current `EmbedBuilder`.
- Only URL/link buttons can be created from a script; interaction buttons
  require bot code.

## Usage

```
,embed create {embed}$v{title: Hello}$v{description: World}
```

or `/embed create`. The same scripts work in welcome messages, auto responders
and other features that accept embed scripts.
