---
title: Zero data retention
description: Route a request only to upstreams whose published terms say they do not store prompt or output content, with a per-request header or an account default.
---

Zero data retention (ZDR) is a routing constraint. A ZDR request is served only
by an upstream that, by its published terms, does not store prompt or output
content, and UsePod stores none either. If no such route can serve the request,
it fails. It is never sent to a non-ZDR route instead.

You can turn it on per request with a header, or for every request on an
account with a default.

## What ZDR does and does not mean

ZDR is a **contractual guarantee, not a technical one**. It rests on each
upstream's published terms and on what UsePod itself stores.

- There is no trusted execution environment and no end-to-end encryption.
- The UsePod gateway processes the request in plaintext, in memory, in order to
  route and bill it.
- The upstream that serves the request also processes it in plaintext.

What is kept and what is not:

| | Prompt and output content | Billing metadata |
| --- | --- | --- |
| UsePod | Not stored | Stored: model, token counts, cost, timestamps, request id |
| ZDR upstream | Not stored, per its published terms | Stored: model, token counts, cost, timestamps, request id |

Boundless keeps such request records for up to 90 days.

## Turn it on for one request

Send `X-Pod-ZDR: true`:

```bash title="One ZDR request"
curl -i https://api.usepod.ai/proxy/<token>/v1/chat/completions \
  -H "content-type: application/json" \
  -H "X-Pod-ZDR: true" \
  -d '{"model":"<model>","messages":[{"role":"user","content":"hi"}]}'
```

Use a model id from the [ZDR model list](#which-models-have-a-zdr-route). A
response served under ZDR carries the response header `X-Pod-ZDR: true`, so you
can check each response.

| `X-Pod-ZDR` | Effect |
| --- | --- |
| `true` | ZDR is on for this request |
| `false` | ZDR is off for this request, even when the account default is on |
| any other value | `400` |
| header absent | The account default applies (off unless you turned it on) |

## Turn it on for an account

Set `zdr_default` on the account profile. Every request made with the token is
then a ZDR request unless it sends `X-Pod-ZDR: false`.

```bash title="Set the account default"
curl -X PATCH https://api.usepod.ai/proxy/<token>/profile \
  -H "content-type: application/json" \
  -d '{"zdr_default": true}'
```

Send `{"zdr_default": false}` to turn it off again. The same setting is on the
dashboard as **Zero data retention**.

The default is a default, not a lock. Anyone holding the account token can send
`X-Pod-ZDR: false` and get a non-ZDR request.

## How a ZDR request is routed

- Only ZDR-eligible centralized providers are used.
- Marketplace GPU operators and key relays (resold keys) are never used.
- There is never a fallback to a non-ZDR route. If every ZDR route for the
  model fails upstream, the request returns `503`.
- `X-Pod-Providers` pins are intersected with the ZDR set. A pin that leaves no
  ZDR provider returns `400`.
- `X-Pod-ZDR: true` together with `X-Pod-Routing-Mode: marketplace-only` is
  contradictory and returns `400`.

A ZDR response has `X-Pod-Route: centralized`, and `X-Pod-Provider-Id` names
the provider that served it.

See [Routing & matching](/marketplace/routing/#zero-data-retention) for how
this sits next to the other routing headers.

### Request fields refused under ZDR

Some options make the upstream pass request content to a third-party service
that has no zero-data-retention terms. A ZDR request that sets either of these
Venice options to `true` returns `400` `zdr_unavailable`, naming the field:

- `venice_parameters.enable_web_scraping` (URLs are fetched through Firecrawl)
- `venice_parameters.enable_x_search` (the search runs at xAI)

When OpenRouter is one of the model's ZDR providers, three more are refused
the same way, because OpenRouter's ZDR rule covers model endpoints and not the
services behind these:

- `plugins`
- `web_search_options`
- OpenRouter server tools (a `tools` entry whose `type` starts with
  `openrouter:`)

On an OpenRouter ZDR route UsePod sets `provider.zdr` and `provider.only`
itself; any other `provider` preference you send is kept.

Nothing is removed from a request. Function tools (`tools`, `tool_choice`) and
every other field are passed through unchanged, including
`venice_parameters.enable_web_search`. What your code does with a tool call is
outside UsePod.

To use one of these options on an account with the ZDR default on, send
`X-Pod-ZDR: false` on that request.

## ZDR upstreams

| Upstream | Which models are ZDR | Published terms |
| --- | --- | --- |
| Venice | Only the models Venice classes as "private" | [Venice privacy](https://docs.venice.ai/overview/privacy.md) |
| Boundless | All served models except the ones Boundless flags Non-ZDR, currently its Anthropic Claude models | [Boundless terms, §3.2](https://inference.boundless.network/terms.md), [Boundless ZDR and privacy](https://inference.boundless.network/docs/zdr-privacy.md) |
| OpenRouter | Models with an endpoint OpenRouter lists as zero data retention without Safety Retention. When those endpoints cost more than the model's normal OpenRouter rate, the model's ZDR rate is higher than its normal rate | [OpenRouter ZDR](https://openrouter.ai/docs/guides/features/zdr.md) |

A ZDR request sent to OpenRouter is pinned to those endpoints, so it cannot be
served by an endpoint that retains prompts for safety review. One exception
applies to every OpenRouter request, ZDR included: OpenRouter screens requests
for child sexual abuse material and may retain flagged content for review and
reporting.

Venice's "anonymized" models are not ZDR, because a third-party provider sees
the prompt. On Venice that class includes all Claude, GPT, and Gemini models.

Many Claude and GPT models have a ZDR route through OpenRouter. **Gemini
models currently have no ZDR route.** A ZDR request for a model without one
returns `400` `zdr_unavailable`. The lists below are the source of truth.

Eligibility is re-checked hourly from each upstream's published catalog. A
model whose status cannot be re-confirmed within 24 hours stops being
ZDR-eligible until it is confirmed again.

## Which models have a ZDR route

```bash title="List ZDR models"
curl "https://api.usepod.ai/proxy/<token>/v1/models?zdr=true"
```

`?zdr=true` lists only models with a ZDR route. When the account default is on,
this is the default listing, so a tool's model picker offers only models that
will work.

The Models screen on the dashboard has a ZDR toggle that shows the same set
with each model's ZDR rate.

## Endpoints

ZDR works on:

- `/v1/chat/completions`
- `/v1/messages`
- `/v1/responses`
- the [x402 pay-per-request](/api/x402-payments/) endpoints, with two
  limits: x402 has no account, so only the header applies; and Boundless
  does not serve x402, so a model whose only ZDR provider is Boundless
  returns `400` `zdr_unavailable` there

Not covered yet. These return `400` when ZDR is on:

- image endpoints
- `/v1/messages/count_tokens`

If the account default is on and a tool calls one of these, send
`X-Pod-ZDR: false` on that call or it fails.

## Pricing

Fewer routes qualify for ZDR, so a model's ZDR rate can be the same as or
higher than its normal rate.

The displayed ZDR rate is the rate of the cheapest ZDR route for the model. A
request is billed at that rate unless that route fails and a more expensive
ZDR provider serves the request, in which case it is billed at that provider's
rate. This is the same rule non-ZDR centralized requests follow.

On OpenRouter, a model's zero-data-retention endpoints can all cost more than
the model's normal OpenRouter price. The model still has a ZDR route. Its
OpenRouter ZDR rate is then the price of its cheapest ZDR endpoints, and a ZDR
request is pinned to the endpoints at or under that rate. The rate is a
ceiling for that route: an OpenRouter request is billed what OpenRouter
charged for it, and no pinned endpoint charges more than the rate.

`X-Pod-Max-Price-Input` and `X-Pod-Max-Price-Output` apply to ZDR rates. A
ZDR request whose every ZDR route is above the ceiling returns `402`.

ZDR rates are published per model:

- On the Models screen, with the ZDR toggle on.
- In `GET /v1/marketplace/models`: each model has
  `zdr: {input_per_1m, output_per_1m}`, or `zdr: null` when it has no ZDR
  route. Each `centralized_providers[]` entry has `zdr: true|false`, and
  `zdr_input_per_1m` / `zdr_output_per_1m` when that provider's ZDR rate
  differs from its normal rate.

See [Pricing](/marketplace/pricing/#zdr-rates).

## Errors

| Status | Error type | When |
| --- | --- | --- |
| `400` | `zdr_unavailable` | The model has no ZDR route |
| `400` | `zdr_unavailable` | ZDR is on and the request is to an image endpoint or `/v1/messages/count_tokens` |
| `400` | `bad_request` | `X-Pod-ZDR` has a value other than `true` or `false` |
| `400` | `bad_request` | `X-Pod-ZDR: true` with `X-Pod-Routing-Mode: marketplace-only` |
| `400` | `bad_request` | An `X-Pod-Providers` pin contains no ZDR provider for the model |
| `503` | `provider_unavailable` | ZDR routes exist for the model but all failed upstream |

None of these falls back to a non-ZDR route.
