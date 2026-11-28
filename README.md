# Zero Budget AI

**[Open the free browser demo](https://git-deoloper.github.io/Zero-Budget-AI/)** — no installation or account needed to browse.

**Find free AI APIs that fit your workload — before you spend anything.**

Zero Budget AI is a standalone, open-source browser tool for developers, students and side projects. Compare documented free tiers, estimate whether your requests fit published limits, and discover explicit free OpenRouter models without providing your API key to this site.

[![Verify](https://github.com/Git-Deoloper/Zero-Budget-AI/actions/workflows/verify.yml/badge.svg)](https://github.com/Git-Deoloper/Zero-Budget-AI/actions/workflows/verify.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-brightgreen.svg)](LICENSE)

![Zero Budget AI dashboard](docs/preview.png)

## Try it in seconds

Open `index.html` in a browser. No build, dependencies, account or API key needed to browse. If your browser restricts local files, serve it locally:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000`. A free static hosting service such as GitHub Pages can serve the checked-in HTML directly. No paid infrastructure is required.

### What it does

- **Workload planner:** enter daily requests and peak requests per minute; optionally enter your own Cloudflare neurons-per-request estimate. It compares against documented OpenRouter and Cloudflare caps and flags where account-specific checks remain necessary.
- **Free-tier comparison:** source-linked notes for OpenRouter, GroqCloud, Gemini Developer API, Cloudflare Workers AI, and local inference. The app distinguishes hosted quotas from local hardware costs.
- **Model discovery:** explicitly refresh the public OpenRouter model registry, or import a saved response. The filter accepts only `:free` variants or `openrouter/free` with text input/output and decimal-string zero pricing across every returned pricing field. It rejects missing prompt/completion prices, numeric prices, unknown or nonzero returned prices, and paid model IDs.
- **Copyable request example:** a text-only cURL request for the selected free model, using your own environment variable. The browser never executes it or requests your credentials.

### Example: 30 requests/day, peak 5/minute

That is within the documented OpenRouter free-variant caps of 50 daily requests and 20 requests per minute, **not** proof that inference will be available or that an account has remaining quota. Failed attempts also count. Cloudflare needs a model-specific neuron estimate; Gemini and Groq need account-specific limits.

## Sources and update policy

Documentation reviewed **2026-11-28**. Sources may change after this date. Each provider card links to its official documentation.

| Option | Published policy / source |
| --- | --- |
| OpenRouter | [Free models and limits](https://openrouter.ai/collections/free-models/), [model registry API](https://openrouter.ai/docs/api/api-reference/models/get-models), [free router](https://openrouter.ai/openrouter/free) |
| GroqCloud | [Rate limits](https://console.groq.com/docs/rate-limits), [billing FAQs](https://console.groq.com/docs/billing-faqs) |
| Gemini | [Pricing](https://ai.google.dev/gemini-api/docs/pricing), [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) |
| Cloudflare | [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [model catalog](https://developers.cloudflare.com/workers-ai/models/) |
| Local inference | [Ollama](https://ollama.com/), [API introduction](https://docs.ollama.com/api/introduction) |

The app deliberately excludes offers that could not be confirmed as ongoing free access. It is not an exhaustive provider list. Rates, geographical eligibility, signup requirements, free variants and account limits can change; a model registry listing is not a price lock or a live billing audit. Do not attach a payment method or enable paid billing merely to use this project. Review official terms, especially privacy and commercial-use rights. No promise of unlimited free AI is made.

**Privacy:** all planner inputs and imported files remain in browser memory. The only automatic browser action is local rendering; the explicit Refresh button requests public metadata from OpenRouter without credentials. Clicking source links opens third-party sites. No inference, analytics, credential storage, or automatic uploads. Copied cURL examples can send a request when you execute them yourself; they require an API key. No real inference requests have been made as part of the project tests.

If refresh fails because of browser CORS, network or provider restrictions, save the public metadata using a terminal and import it:

```sh
curl --fail --max-time 30 https://openrouter.ai/api/v1/models -o models.json
```

The example above downloads public model metadata only. Imported data is not authenticated and its original freshness is not established.

## Development

Node.js 22+ and Python 3 are used for development, but not required for the standalone browser artifact.

```sh
python scripts/build.py
node --test tests/core.test.js
```

The build embeds `src/core.js`, `src/app.js` and `src/style.css` into `src/page.html`, producing `index.html`. Commit the regenerated file. Tests cover boundary cases and fail-closed model filtering. Optional browser smoke test (requires Playwright and Chromium):

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser_smoke.py
```

The browser test uses synthetic fixtures and blocks real requests. Actual live registry access, account eligibility, and inference are untested. A network failure is surfaced instead of fabricated results.

## Contribute

Report a changed free-tier policy with an official documentation URL, date reviewed, and exact affected account/model restrictions. See [CONTRIBUTING.md](CONTRIBUTING.md). The project is MIT-licensed; it does not redistribute provider models or credentials.

## Related projects

- [AI-Subscriptions-Alternatives](https://github.com/Git-Deoloper/AI-Subscriptions-Alternatives) — Compare free and open-source software for local AI workflows.
- [endpoint-atlas](https://github.com/Git-Deoloper/endpoint-atlas) — Inspect OpenAPI specifications and prepare requests.
