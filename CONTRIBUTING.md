# Contributing

## Topic text

A topic lives in `topics/<topic-id>/` with one file per language, `vi.md` and `en.md`. Both follow the same shape:

```markdown
# Topic title

One short paragraph: what it is and why jobs in Vietnam ask for it. No more than about 80 words.

- [@official@Title of the link](https://example.org/docs)
- [@article@Another link](https://example.org/guide)
```

- Resource types, in this order: `@official@`, `@opensource@`, `@article@`, `@course@`, `@video@`, `@book@`. At most 8 links.
- Prefer official documentation and well-known free sources. Run `npm run check-links` before opening a pull request.
- The Vietnamese text is written for Vietnamese readers, not translated word for word. Keep technical terms in English where Vietnamese developers use them in English (API, container, pipeline).
- A topic is shared: `topics/git/` serves every roadmap that lists `git`. Write it so it reads well in any of them.

## Roadmaps

`roadmaps/<slug>/roadmap.json` lists sections and their topics:

```json
{
  "slug": "backend",
  "sections": [
    {
      "id": "language",
      "title": { "vi": "Ngôn ngữ lập trình", "en": "Programming language" },
      "topics": [
        { "topic": "java", "skills": ["java"] },
        { "topic": "go", "skills": ["go"], "terms": ["golang"] }
      ]
    }
  ]
}
```

- `skills` are slugs from `taxonomy/skills.json`. They decide which jobs count as asking for the topic.
- `terms` are extra spellings searched in job descriptions when picking the quoted line.
- `only_with` lists topics this one belongs to, e.g. `spring-boot` with `["java"]`: it is suggested only to people on that path. One level deep.
- `choices` (next to `sections`) groups topics that stand in for each other: `{ "id": "language", "title": {…}, "topics": ["java", "go"], "primary": true }`. Knowing one member is enough. `primary` marks the choice that decides which jobs fit (language, platform).
- Start from data: `npm run propose -- --db <db> --role <slug>` lists what jobs in the role ask for.

## Evidence

`evidence/*.json` and `dist/roadmaps.json` are generated. Regenerate them with `npm run evidence` and `npm run bundle`; do not edit them by hand. Commit the regenerated evidence: the next run reads its tiers so topics near a threshold stay put. `npm run validate` fails when no job asks for a topic, or when a topic has no quoted posting (a warning only for small-sample roles and optional topics). A role with fewer than 40 jobs in the window stays out of the bundle.
