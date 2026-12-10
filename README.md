# Legacy Ready

An MCP server that helps Indian families map their life admin (bank accounts, FDs, insurance, mutual funds, EPF/UAN, NPS, DigiLocker) while they are healthy, so that in an emergency the family does not start from zero.

> Planning aid, not legal advice. Legacy Ready never stores passwords, PINs, OTPs or full account numbers. All demo data is fictional.

**Live deployment:** https://legacy-ready-1-6b195bcd-maimoona-ziya-quadai.app.nitrocloud.ai
**MCP endpoint:** https://legacy-ready-1-6b195bcd-maimoona-ziya-quadai.app.nitrocloud.ai/mcp

## The problem
After a death, families often cannot claim money because the nominee was never set, the policy number is unknown, the linked mobile number is not reachable for OTPs, or nobody knew an account existed. In India this can mean a long succession process or an unclaimed investment.

## Why MCP
The rules, the weights and the saved state live on the server. Any MCP client (Studio, ChatGPT, Claude) can call the same tools and render the same widgets, so the family's readiness picture is consistent everywhere.

## Tools
| Tool | What it does |
|---|---|
| `add-asset` | Save an asset: type, nickname, institution, nominee flag, where papers are kept, whether the family knows it exists |
| `list-assets` | List saved assets, optionally filtered by type |
| `readiness-score` | Weighted family readiness percentage with a 3-step guide (Add assets, Score, Blockers) |
| `list-blockers` | Ranked gaps with a plain-English problem and next action; the death certificate blocker is always pinned first |
| `simulate-day-one` | Timeline of the problems the family would face on Day 1, Week 1 and Month 1, each with severity and a fix |

## Widgets
- `readiness-dial`: score dial with the 3-step guide
- `blockers-list`: ranked gaps with icons and "what to do next"
- `day-one-timeline`: Day 1 / Week 1 / Month 1 problems

## Built with NitroStack
The server is built with the NitroStack TypeScript SDK (`@nitrostack/core`), developed in NitroStack Studio and deployed to NitroStack Cloud. Rules are held in a JSON file, so gaps and weights can be changed without code changes.

## Architecture
```
src/            MCP server entry, modules (tools), widgets
rules/          readiness rules: gap types, weights, plain-English problems, next actions
fixtures/       fictional demo assets (Sample Bank, Demo Life Insurance, Sample AMC, ...)
.env.example    optional NitroStack settings (no secrets)
```

## Install and run locally
```
npm install
npm run dev
```
Open the project in NitroStack Studio (Add Server, Nitro Project) to run the tools and preview the widgets.

```
npm run build
npm start
```

## Environment
No secrets are required. `.env.example` lists optional NitroStack settings (log level, transport type, MCP protocol version). Copy it to `.env` only if you want to change them.

## Usage
1. Run `readiness-score` to see the family's readiness.
2. Run `list-blockers` to see what to fix first.
3. Run `simulate-day-one` to see what the family would face today.
4. Use `add-asset` to record an asset and watch the score change.

## Safety
- Stores references and locations only, never credentials or full account numbers
- Fictional institutions in all demo data
- Planning aid, not legal advice
