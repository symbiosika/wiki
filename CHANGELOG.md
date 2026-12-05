# Changelog

Every PR that changes the app raises the version in `backend/package.json`
and adds an entry here (rules: `AGENTS.md` → "Versioning"). The running
version is visible at `GET /health` and as the MCP `serverInfo.version`.

## [0.20.0] - 2026-12-05

- The sidebar tree remembers which pages and sections are open (per browser
  and organisation), so a page reload shows the same tree as before. Pages
  that were deleted meanwhile and teams you left are dropped automatically.

## [0.19.2] - 2026-11-09

- Fix: when the chat fails, it now says why instead of only "Es ist ein
  Fehler aufgetreten" — e.g. that the AI model is busy, that the OpenRouter
  privacy settings (Zero Data Retention) exclude every provider of the
  configured model, that the API key was rejected or the credits are used
  up. The provider's own message is available under "Technische Details".
  The server log shows such errors on one readable line.

## [0.19.1] - 2026-11-09

- Fix: opening a wiki link while signed out now lands on that page after
  the login instead of the start page. This works for the login link by
  e-mail, passkeys and Microsoft 365. Only targets on the wiki itself are
  followed after the login.

## [0.19.0] - 2026-11-06

- Teams with "Automatically add new users to this team" now let team admins
  choose the access new users get: "Read" (default) or "Read/Write". Teams
  that already had the option switched on now add new users read-only until
  an admin picks "Read/Write"; existing members are not changed.

## [0.18.2] - 2026-10-30

- Fix: an organisation owner always has read/write access to the
  organisation's knowledge. Owners that were set to "Read" could no longer
  write organisation-wide pages and had no way to undo it; they get write
  access back, and setting an owner to "Read" no longer takes effect. The
  members table shows the owner as "Read/Write" (locked) and only lets admins
  and owners change other members' access.

## [0.18.1] - 2026-10-30

- The agent instructions editor now accepts up to 50,000 characters (was
  20,000).

## [0.18.0] - 2026-10-28

- New: neutral, configurable branding. The wiki no longer names a particular
  company: the default name is "Wiki" and the default icon a neutral book.
  `APP_NAME`, `APP_DESCRIPTION`, `APP_ICON_URL` and `APP_PREVIEW_IMAGE_URL`
  set name, description and icon. The server writes them into the page title
  and Open Graph tags of every HTML page, so link previews (WhatsApp, Slack,
  Teams, …) show the installation's own name and image; with `APP_ICON_URL`
  set, the default favicon redirects to it.
- Deployments that relied on the old default name "Symbiosika Wiki" now show
  "Wiki" — set `APP_NAME` to keep a name.

## [0.17.1] - 2026-10-28

- Fix: creating further organisations is now switched on in the app code
  (`allowOpenTenantCreation` in `defineServer`) instead of via the
  `ALLOW_OPEN_TENANT_CREATION` env variable, so it works on every deployment
  without extra configuration. The env variable is gone.

## [0.17.0] - 2026-10-28

- New: every user can create further organisations, not only their first one
  ("Organisation anlegen" no longer fails with "User already has an tenant").
  Controlled by the framework flag `ALLOW_OPEN_TENANT_CREATION`, which the wiki
  sets to `true` (docker-compose, `.env.prod.example`, local env defaults).
- Framework update: also brings the new shared layout for all default emails.

## [0.16.0] - 2026-10-25

- New: artifacts — publish a static HTML page (e.g. a Claude artifact) as a
  wiki page. Upload a ZIP (with `index.html`) or a single `.html` file via
  "Import → Artifact (HTML)"; the page shows it full-size and sits in the page
  tree (with its own icon) like any other page, with the page's visibility.
  New versions, ZIP download and removal from the page's toolbar; the last 5
  versions are kept.
- Artifacts run sandboxed: served with a CSP `sandbox` (opaque origin, no
  session cookie, no wiki API) under a short-lived signed URL; scripts only
  from the common CDNs (cdnjs, jsDelivr, unpkg, Tailwind, jQuery) and Google
  Fonts. The upload check reports absolute paths and `window.claude` usage.
- MCP: new tool `publish_artifact` — Claude can put an artifact straight into
  the wiki (new page or new version of an existing one).

## [0.15.3] - 2026-10-15

- Fix: pasting markdown or using "insert markdown" inserted nothing when the
  text held a list item that was empty or started with an image, heading,
  code block or nested list. Such items now get the leading paragraph the
  editor requires, so the content arrives.

## [0.15.2] - 2026-10-13

- The project is now open source under the Apache License 2.0 (`LICENSE`,
  `NOTICE`); the package manifests declare `"license": "Apache-2.0"`.
- Package names renamed from `template-fullstack-app-*` to
  `symbiosika-wiki-backend` / `symbiosika-wiki-frontend`.

## [0.15.1] - 2026-10-06

- The page's "notify users by email" menu now uses an envelope icon instead
  of the rocket, with the tooltip "Benachrichtigen" / "Notify".

## [0.15.0] - 2026-10-06

- Download blocks get an editable display name (pencil button on the card in
  the editor). Default is still the file name; the downloaded file keeps its
  own name, which the card shows below the display name.
- New "Publish" menu (rocket icon) on a wiki page with "Notify users by
  email": sends an editable message plus a link to the page to every member
  of the page's team, the whole organisation for organisation-wide pages, or
  just the owner for personal pages. Needs write access to the page
  (`GET`/`POST /tenant/:tenantId/wiki/:pageId/notify`).

## [0.14.0] - 2026-10-06

- Framework update: impersonation sessions — an actor (e.g. a support admin)
  can act as another user via a session JWT with RFC 8693 `act` claim;
  owner-only actions (password/e-mail change, API tokens, passkeys, …) are
  blocked while impersonating.
- Framework update: `GET /user/me` additionally returns `actor` and
  `sessionExpiresAt`.
- Framework update: secrets are unique per tenant — fixes one tenant
  overwriting another tenant's secret of the same name (migration
  `0044_modern_thing`).
- Framework update: requests during startup get `503 starting` (and
  `/health` answers) instead of crashing the server before all routes are
  registered.

## [0.13.1] - 2026-10-06

- Settings: plain organisation members now only see their own organisations
  and teams. The member list, organisation details and the tabs Chat-Agent,
  Dokument-Tags, Agenten-Anweisungen, KI-Nachbearbeitung, OAuth-Apps, Jobs and
  Validierungsläufe are shown to admins and owners only; members who open one
  of these pages directly are sent back to their organisation list.

## [0.13.0] - 2026-10-05

- Editor: new block "Button" (`/button`) — a link shown as a button with its
  own label, three styles (primary, secondary, outline) and alignment.
  Click a button while editing to change or remove it. With an optional
  preview image (e.g. a video thumbnail) the button becomes a link card:
  image, name, address with a "URL kopieren" button, and the button itself.
- Editor: new block "Download" (`/download`, or drop any non-image file onto
  the page) — uploads a file (max. 25 MB) and shows it as a card with name,
  type and size; pictures get a preview. Downloads go through new page-scoped
  routes (`POST/GET /tenant/:tenantId/wiki/:pageId/files…`, public:
  `/public/wiki/:tenantId/pages/:pageId/files/:file`) and are always served
  as attachments.
- Collections: new column type "Button" — stores a web address, shown as a
  "Hier klicken" button.
- MCP: files of download blocks are no longer listed as `embeddedImages`.

## [0.12.0] - 2026-10-05

- Framework update: registration domains — users signing up with an e-mail
  address of a configured domain skip the invitation code and join the
  tenant automatically (migration `0043_registration_domains`).
- Framework update: pre-register verifications now run on every sign-up path
  (magic link, OAuth2, Hanko).
- Framework update: new S3 storage backend next to db and local, plus
  temporary share URLs for stored files on every backend.

## [0.11.1] - 2026-10-01

- Chat agent: the custom system prompt may now be up to 25,000 characters
  (was 8,000) — in Verwaltung → Chat-Agent, the chat settings and the MCP
  tool `update_chat_agent_config`.

## [0.11.0] - 2026-10-01

- MCP: new tools `get_chat_agent_config` and `update_chat_agent_config` read
  and replace the organisation's custom system prompt of the chat agent (the
  same setting as Verwaltung → Chat-Agent), so it can be maintained from a
  chat app as well.

## [0.10.0] - 2026-09-29

- Verwaltung → Chat-Agent shows the AI connection: whether the OpenRouter
  API key is set and which model is active (new endpoint
  `GET /tenant/:tenantId/chat/ai-status`; the key itself is never returned).

## [0.9.182] - 2026-09-29

- AI tests: failed questions now record and log the real cause of an AI
  error — which stage failed (agent or judge), HTTP status, upstream provider
  and its raw error message — instead of only "Failed after 3 attempts. Last
  error: Provider returned error".

## [0.9.181] - 2026-09-29

- Versioning: the app carries a semver version (`backend/package.json`).
  `GET /health` reports it together with the build commit and build time,
  and the MCP server reports it as its version. CI checks that every PR
  changing the app raises it.
- MCP: AI-test tools — build, run and evaluate AI test suites
  (suites, questions, runs, results, run comparison).
