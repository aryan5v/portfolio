---
title: "Sample: how to add a post"
date: 2026-12-27
description: Shows every element a post can use. Samples are never published.
topics: [guide, maths]
cover: neel
---

This is a sample. Everything in `content/samples/` shows only on your own machine and is never published.

## Start a post

Add one markdown file to `content/writing/`. The file name becomes the address, so `my-first-post.md` is published at `/writing/my-first-post/`. Start it like this:

```yaml
---
title: The title, exactly as you want it shown
date: 2027-01-15
description: One optional line, shown under the cover.
topics: [maths, machine learning]
draft: true
---
```

While `draft: true` is there, the post shows with `npm run dev` but is left out of the published site and the feed. Remove that line and push to `main` to publish. The markdown file itself is still visible in the GitHub repository, even as a draft.

### Covers and topics

Topics are what the writing page filters by. Use the same words as the lab posts, such as `quantization` or `local ai`, to group the two together. Each cover draws its own kolam from the file name, in one of three palettes. To choose the palette, add `cover: marigold`, `cover: neel` or `cover: mor`.

## Maths

Inline maths goes between single dollar signs, so `$e^{i\pi} + 1 = 0$` gives $e^{i\pi} + 1 = 0$. Double dollar signs on their own lines give a displayed equation:

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$

Write a price with a backslash, as in `\$5`, so it is not read as maths.

## Code

Name the language after the opening backticks:

```python
def mean(values):
    # an empty list has no mean
    return sum(values) / len(values)
```

## Images

Put the file in `public/writing/` and describe it in the square brackets for people who cannot see it. Images there are published as they are, including any location data in a photo, and even when the post is a draft.

```markdown
![A short description](/writing/my-image.jpg "An optional caption")
```

![The letters AK on a dark square](/favicon.svg "An image with a caption. This is the site's icon.")

## Lists, quotes and tables

- Lists use hyphens.
- [Links](https://www.markdownguide.org/basic-syntax/) use square and round brackets.

> A quote starts with an angle bracket.

| element | how to write it |
| --- | --- |
| bold | `**bold**` |
| italic | `*italic*` |

## Footnotes

Put a marker in the text and the note anywhere below it.[^1]

```markdown
A sentence with a note.[^1]

[^1]: The note.
```

[^1]: Notes are collected at the end of the post.
