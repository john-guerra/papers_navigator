# CHI 2026 data

Generated from the SIGCHI program of ACM CHI 2026 (Barcelona, April 13–17, 2026):
<https://files.sigchi.org/conference/program/CHI/2026>, the data behind
<https://programs.sigchi.org/chi/2026>. That program is licensed
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); titles, abstracts and
author names in these files come from it and keep that license.

The program has no paper keywords, so `keywords` is empty for every item. What we tried and how
to add them later: `docs/notes/2026-12-03-chi2026-keywords.md`.

Regenerate:

```sh
.venv/bin/python -m pipeline.fetch_sigchi --conference chi2026          # or --file <downloaded program JSON>
.venv/bin/python -m pipeline.embed --conference chi2026
.venv/bin/python -m pipeline.short_labels --conference chi2026 --llm lmstudio   # optional, needs LM Studio
```
