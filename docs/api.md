# REST API

`/api/v1` lets your own tools read and write feedback: boards, posts, comments, votes, statuses
and users. For AI assistants there is the MCP server ([mcp-and-ai.md](mcp-and-ai.md)).

## Authentication

Moderators and admins create an **API key** in their profile (Profile › API key). It is shown
once; a new key replaces the old one. Send it with every request:

```bash
curl -H "Authorization: Bearer $ASTUTO_API_KEY" https://feedback.example.com/api/v1/posts
```

The key acts as its owner: changes appear in the audit log with source *REST API*, and the key
stops working when the account loses its moderator role or is blocked.

## Reference

The OpenAPI description is served at `/api-docs/v1/swagger.yaml` (with multi-tenancy on the
`api.` subdomain of `BASE_URL`). It is generated from the API specs when the image is built
(locally: `RSWAG_SWAGGERIZE=true RAILS_ENV=test bundle exec rake rswag:specs:swaggerize` writes
`swagger/v1/swagger.yaml`). Load it into Swagger UI, Postman, Insomnia or a client generator.

| Resource | Endpoints |
| --- | --- |
| Boards | list, show, create |
| Changelog | list (also by `external_id`), show, create or update by `external_id`, update, delete |
| Statuses | list |
| Posts | list, show, create (also for another author), update, delete; move to another board, change status, approve, reject |
| Comments | list, show, create, update, delete; mark or unmark as post update |
| Votes | list, show, vote and unvote on behalf of a user |
| Users | list, show, find by email, create, block |

## Limits and conventions

- 100 requests per 5 minutes per IP address and per key; more get HTTP 429.
- JSON in and out; times in ISO 8601 (UTC).
- Responses include email addresses of users, since only moderators and admins hold keys.
- Posts can carry a source (`source_url`, `source_label`), e.g. the Slack thread they came from.

## Changelog from a release pipeline

The changelog does not have to be written by hand: a pipeline can send the release notes when a
release is published. Write them for the people using your product (what changed for them), not
the raw `git log`: commit messages are written for developers. Entries arrive as **drafts**, so
a moderator reads them on `/changelog` and publishes them; send `"published": true` to skip that.

- `external_id` is the id of the release, usually its tag. Sending the same `external_id`
  again updates that entry instead of adding a second one, so a pipeline can run twice. A
  re-run overwrites title and text, also changes a moderator made in the meantime.
- `post_ids` links the feedback posts the release delivers. When the entry is published, their
  followers get an email (once per person).
- Without `published` an existing entry keeps its state, so re-sending the notes of a published
  release does not turn it back into a draft.

GitHub Actions, on every published release (the key belongs to a moderator; store it as the
secret `ASTUTO_API_KEY` and the address of your feedback space as the variable `ASTUTO_URL`):

```yaml
# .github/workflows/changelog.yml
name: Changelog
on:
  release:
    types: [published]
jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - name: Send the release notes to Astuto Evolution
        env:
          ASTUTO_API_KEY: ${{ secrets.ASTUTO_API_KEY }}
          ASTUTO_URL: ${{ vars.ASTUTO_URL }}
          TITLE: ${{ github.event.release.name || github.event.release.tag_name }}
          BODY: ${{ github.event.release.body }}
          TAG: ${{ github.event.release.tag_name }}
        run: |
          jq -n --arg title "$TITLE" --arg body "$BODY" --arg tag "$TAG" \
            '{title: $title, body: $body, external_id: $tag}' |
          curl --fail-with-body -sS -X POST "$ASTUTO_URL/api/v1/changelog_entries" \
            -H "Authorization: Bearer $ASTUTO_API_KEY" -H "Content-Type: application/json" \
            --data-binary @-
```

GitLab CI, in a job that runs for tags (`CI_COMMIT_TAG`). The text is the description of the
GitLab release of that tag, so create the release first (by hand or in an earlier job):

```yaml
changelog:
  stage: deploy
  image: alpine:3
  rules:
    - if: $CI_COMMIT_TAG
  script:
    - apk add --no-cache curl jq
    - >
      BODY=$(curl -sS --header "JOB-TOKEN: $CI_JOB_TOKEN"
      "$CI_API_V4_URL/projects/$CI_PROJECT_ID/releases/$CI_COMMIT_TAG" | jq -r '.description // ""')
    - >
      jq -n --arg title "Version $CI_COMMIT_TAG" --arg body "$BODY" --arg tag "$CI_COMMIT_TAG"
      '{title: $title, body: $body, external_id: $tag}' |
      curl --fail-with-body -sS -X POST "$ASTUTO_URL/api/v1/changelog_entries"
      -H "Authorization: Bearer $ASTUTO_API_KEY" -H "Content-Type: application/json" --data-binary @-
```

From a `CHANGELOG.md` or the commits of a release, an AI assistant with the MCP tool
`save_changelog_entry` can write the user-facing text and save it as a draft
([mcp-and-ai.md](mcp-and-ai.md)).
