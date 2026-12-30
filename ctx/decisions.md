# Decisions

Append-only log. Format: `YYYY-MM-DD — decision — rationale`.

- 2026-11-08 — release workflow uploads renamed per-browser zips via softprops/action-gh-release — avoids `tabbo.zip` collision, supports backfill via workflow_dispatch.
- 2026-12-30 — declare `optional_host_permissions: ["<all_urls>"]` and request/guard screenshot capture — supports Firefox MV3 runtime host permission opt-in (+ `runtime.reload()` quirk) in settings while keeping Chrome `host_permissions` unaffected and falling back to blank placeholders on missing permission or capture errors.
