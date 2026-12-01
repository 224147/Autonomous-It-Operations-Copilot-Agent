# CI fix report – frontend type-check and backend pip-audit

Date: 2026-12-01 · Base commit: `d384378` (Replace frontend with TroubleshootAI React application)

## 1. Original failures
1. **Frontend job – `npx tsc --noEmit`**: 9 errors. Two `TS2307 Cannot find module '../../investigations/data/templates'`
   (in `Home.tsx` and `investigations/pages/Templates.tsx`), followed by implicit-`any` / `unknown` errors (TS7006, TS2322, TS2345).
2. **Security job – `pip-audit -r requirements.txt`**: 5 findings in `chromadb 1.5.9` (4 distinct IDs:
   PYSEC-2026-311 ×2, PYSEC-2026-3813, PYSEC-2026-3814, PYSEC-2026-3815).

Both failures reproduced locally before any change: the same 9 tsc errors from a `git archive HEAD` checkout, and the same 5 pip-audit findings.

## 2. Root causes
- **Frontend**: `src/features/investigations/data/templates.ts` existed in the source project but was never committed. The root
  `.gitignore` contains the Python rule `data/`, which also matched `frontend/src/features/investigations/data/`. With the module
  missing, every value imported from it became untyped, so the TS7006/TS2322/TS2345 errors were knock-on effects, not separate bugs.
  `frontend_backup/` (the previous MUI app) had no template data. The file was restored from the local source project.
- **Backend**: four real advisories against ChromaDB. Every one covers `chromadb <= 1.5.9`, and 1.5.9 is the newest release
  on PyPI. GitHub's advisory database lists **no patched version** (`first_patched_version: null`, checked 2026-12-01).

## 3. Files changed
| File | Change |
|---|---|
| `.gitignore` | `!frontend/src/**/data/`, so frontend source folders named `data` are tracked |
| `frontend/src/features/investigations/data/templates.ts` | Added; typed (`InvestigationTemplate`, `TemplateIconName`, `TemplateCategory`, `Record<…, LucideIcon>`); removed the original `as any` |
| `frontend/src/features/investigations/data/templates.test.ts` | Added; 2 tests (6 templates, unique titles used as React keys, every icon mapped) |
| `frontend/package.json`, `frontend/package-lock.json` | `vitest` ^3.2.7 → ^4.1.12 (see §4); lockfile changes limited to the vitest subtree |
| `rag/store.py` | `assert_safe_collection_config` + `UnsafeCollectionConfigError`: fail closed on collections that request `trust_remote_code` or a non-default embedding function |
| `tests/test_monitoring_rag.py` | 5 tests for the guard |
| `security/pip-audit-exceptions.json` | Time-boxed, approved exceptions for exactly the 4 ChromaDB IDs (expire 2027-01-31) |
| `scripts/check_audit_exceptions.py` | Validates exceptions (required fields, ≤ 90 days, not expired); `--check-upstream` fails once PyPI has a chromadb release newer than 1.5.9; `--ignore-args` emits the `--ignore-vuln` flags |
| `tests/test_audit_exceptions.py` | 5 tests for the exception checker |
| `.github/workflows/ci.yml` | Adds the exception-validation step; `pip-audit` still runs on every dependency, ignoring only the listed IDs |
| `CI_FIX_REPORT.md` | This report |

No UI files changed. `Home.tsx` and `Templates.tsx` needed no edits: with a typed module their callbacks infer correctly.

## 4. Frontend fixes
- Restored and committed the shared templates module at its original path, so imports are unchanged.
- Explicit interface. Template names, descriptions, categories and icons are unchanged, and so are layout and behavior.
- No `any`, type assertions, `@ts-ignore` or weaker `strict` settings anywhere in `src`.
- `vitest` 3.2.7 (added during the integration) pulled in `tinypool` 1.1.1, which has **2 critical** npm advisories
  (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr), plus `@vitest/mocker` advisories. Trivy's `CRITICAL,HIGH` filesystem scan
  could fail on these. I upgraded to vitest 4.1.12, which supports Vite 6 and no longer uses tinypool. `npm audit` now shows 0 critical and 0 high.

## 5. ChromaDB findings and remediation
| ID | Aliases | Severity | Affected | Issue |
|---|---|---|---|---|
| PYSEC-2026-311 | GHSA-f4j7-r4q5-qw2c, CVE-2026-45829 | Critical (CVSS 10.0) | 1.0.0 – 1.5.9 | Pre-auth RCE: create-collection request with an embedding-function model and `trust_remote_code=true` |
| PYSEC-2026-3814 | GHSA-36p7-vc44-83pf, CVE-2026-45833 | Critical | 0.4.17 – 1.5.9 | Authenticated RCE via the same vector on update-collection (needs UPDATE_COLLECTION) |
| PYSEC-2026-3815 | GHSA-xph7-9rjv-w5fr, CVE-2026-45831 | High (CVSS 8.8) | 0.5.0 – 1.5.9 | `SimpleRBACAuthorizationProvider` ignores tenant/database/collection scope |
| PYSEC-2026-3813 | GHSA-2wm9-hf6c-p5cr, CVE-2026-45830 | High (CVSS 8.8) | 0.4.17 – 1.5.9 | Missing tenant authorization: any authenticated user can read/write any tenant's data |

Sources: pip-audit (PyPI advisory data) and the GitHub Advisory Database API (`api.github.com/advisories/<GHSA>`). Both cite NVD,
Red Hat, chroma-core issues #6717 and #7588, and the HiddenLayer advisories.

**How this project uses Chroma** (`rag/store.py`, `backend/container.py`, `backend/config.py`):
- `chromadb.PersistentClient` (embedded, no HTTP server) when `CHROMA_HOST` is empty. This is the default, and it's what tests and the evaluation harness use.
- `chromadb.HttpClient` → the `chroma` service (`chromadb/chroma:1.5.9`) in docker-compose / Kubernetes when `CHROMA_HOST` is set.
- Embeddings are always computed by `rag.embeddings` and passed explicitly. No `trust_remote_code`, sentence-transformers or
  HuggingFace embedding functions appear anywhere in the repo, and nothing configures multiple tenants or databases, Chroma RBAC, or server auth.

**Remediation chosen** (no patched version exists, so an upgrade isn't possible):
1. *Upgrade*: not possible; 1.5.9 is the latest release. Downgrading to < 0.4.17 would be a much older, API-incompatible release and still not fix CVE-2026-45829's class of issue, so it was rejected.
2. *Application guard*: `KnowledgeBase` now refuses a collection whose stored config requests `trust_remote_code`
   anywhere, or names an embedding function other than Chroma's built-in `default`. A poisoned collection on a shared Chroma server therefore
   can't make the backend load remote code.
3. *Exposure (existing, verified)*: docker-compose doesn't publish the chroma port. The Kubernetes `datastores` NetworkPolicy
   allows ingress to chroma only from `copilot-backend` and `copilot-migrate`. The Helm chart doesn't deploy Chroma; it points at
   `CHROMA_HOST`, so operators must give that external service the same isolation.
4. *Temporary exception*: `security/pip-audit-exceptions.json`, approved 2026-12-01 by Akhil Sharma, expires 2027-01-31.
   CI fails when an exception expires, when it lacks an approver or mitigation, or when PyPI publishes a chromadb release newer than 1.5.9.
   Any other new finding still fails `pip-audit`.

**Exception process**: to renew, re-check the advisories, confirm the mitigations still hold, and update
`approved_by` / `approved_on` / `expires_on` (max 90 days) in a reviewed PR. When the upstream check fails: upgrade chromadb in `requirements.txt`
and the `chroma` image tags (`docker-compose.yml`, `deployment/kubernetes/30-datastores.yaml`), re-run pip-audit and the RAG tests, then delete the entries.

**Alternative vector store**: not migrated. A move (e.g. pgvector on the existing PostgreSQL) would replace `KnowledgeBase`'s
storage, filtering and persistence layer, and would need a data migration and re-validation of the evaluation gates (RCA ≥ 85%).
Revisit only if no upstream fix lands before the exception expires.

## 6. Dependency versions
| Package | Before | After |
|---|---|---|
| chromadb (Python) | 1.5.9 (`>=0.5,<2.0`) | unchanged (no fixed release) |
| langgraph / openai | 1.2.24 / 3.61.0 | unchanged |
| vitest (frontend, dev) | 3.2.7 | 4.1.12 |
| tinypool (transitive) | 1.1.1 | removed |
| @vitest/* | 3.2.7 | 4.1.12 |

There is no Python lock file in the repo (only `requirements*.txt`); the backend Dockerfile installs `requirements.txt` directly.

## 7. Frontend results
Run from a clean copy of the tracked files (what CI checks out). The `npm ci` step used npm 10.9 and Node 22.23:
- `npm ci`: OK
- `npx tsc --noEmit`: exit 0, no errors
- `npm test`: 2 files, 4 tests passed
- `npm run build`: OK (`tsc -b && vite build`, 1597 modules; the CSS bundle is identical to the original app)
- `npm audit`: 0 critical, 0 high, 2 moderate (react-router; see §9)

## 8. Backend results
Python 3.12.3, clean virtualenv:
- `pip install -r requirements-dev.txt` (includes `requirements.txt`): OK
- `pip check`: no broken requirements
- `pip-audit -r requirements.txt`: 5 findings (unchanged, expected)
- `python scripts/check_audit_exceptions.py --check-upstream`: OK (4 accepted risks listed)
- `pip-audit -r requirements.txt $(python scripts/check_audit_exceptions.py --ignore-args)`: "No known vulnerabilities found, 5 ignored"
- `python -m pytest tests`: **81 passed** (71 existing + 10 new), including all RAG/knowledge-base tests
- `ruff check .`: all checks passed
- `bandit -r backend agents rag workflows services monitoring infrastructure -c pyproject.toml -ll`: no issues
- `python -m agents.evaluation.harness --seeds 3`: passed (detection 0.90, RCA 0.85, remediation coverage 0.70, no failures)

**Not verified:**
- Docker image builds: the sandbox can't reach Docker Hub (`docker/dockerfile:1.7`, `node:22-alpine`, `python:3.12-slim`).
- The PostgreSQL test run, `alembic check`, Helm/kubeconform/Terraform validation and Trivy weren't run locally.

## 9. Remaining risks / unresolved findings
- **ChromaDB CVE-2026-45829 / 45833 / 45830 / 45831 stay unfixed upstream.** The residual risk is mainly the `chromadb/chroma:1.5.9`
  server container: anyone who can reach it over the network can run code on it. Keep it unreachable except from the backend. Don't publish
  its port or put it behind an ingress. Consider an authenticating proxy in front of it.
- Trivy's image scan uses `ignore-unfixed: true`, so it is expected to skip these unfixed chromadb CVEs. That is an existing CI setting, not changed here.
- `react-router-dom` 6.x has 2 moderate advisories (GHSA-wrjc-x8rr-h8h6 open redirect, GHSA-337j-9hxr-rhxg SSR-only). The fix
  requires React Router 7 (a major upgrade), so it was left out of scope. Below Trivy's CRITICAL/HIGH threshold.
- Google Fonts are blocked by the NGINX CSP, and the backend API contract gaps remain (see `frontend/INTEGRATION_NOTES.md`).

## 10. Will CI pass?
- **Frontend job** (`npm ci`, `npx tsc --noEmit`, `npm test`, `npm run build`): expected to pass. The exact commands passed locally.
- **Security job, pip-audit**: expected to pass, with the 4 ChromaDB IDs reported as an explicit, approved and time-boxed exception, not as fixed.
  It will turn red again on 2027-01-31, or as soon as a newer chromadb is published.
- Bandit is expected to pass (verified). Trivy and SonarQube weren't run locally.

## 11. Follow-up: Trivy misconfiguration failures (security job, run 46638344419)
After the pip-audit fix, the security job got as far as `trivy fs` and failed on 4 HIGH findings that had been there before (the job
used to stop earlier, at pip-audit):
- **DS-0002** `frontend/Dockerfile`: no `USER` instruction. Fix: `USER 101` in the runtime stage. `nginxinc/nginx-unprivileged` already
  runs as uid 101 and listens on 8080, so behavior is unchanged.
- **KSV-0014** ×3 `deployment/kubernetes/30-datastores.yaml` (postgres, redis, chroma): fix is `readOnlyRootFilesystem: true` on each
  container, with writable paths on volumes: the existing data PVCs, the existing postgres socket emptyDir (`/var/run/postgresql`), and a new
  `/tmp` emptyDir (256Mi) per container.

Verification (Trivy 0.76.2, same version as CI): `trivy fs --scanners secret,misconfig --severity CRITICAL,HIGH --exit-code 1` → exit 0,
both files report 0 misconfigurations. The local run reproduced the 4 findings before the fix. `kubeconform -strict` on the manifest: 6/6 valid.
The vulnerability scanner couldn't run locally (no access to the Trivy DB mirror); it reported 0 in CI and no lockfile changed.
**Not verified at runtime:** the containers weren't started (no Docker Hub access here). After deploying, confirm all three StatefulSets
become Ready (`kubectl -n copilot rollout status statefulset/{postgres,redis,chroma}`). If an image needs another writable path, add an
emptyDir for that path rather than dropping `readOnlyRootFilesystem`.
