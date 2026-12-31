# Dasher 🦌 — the gift-finding agent

[![Last commit](https://img.shields.io/github/last-commit/chenhuiyu/dasher)](https://github.com/chenhuiyu/dasher/commits) [![Stars](https://img.shields.io/github/stars/chenhuiyu/dasher?style=flat)](https://github.com/chenhuiyu/dasher/stargazers)

**Can a gift recommender respect a budget and a hard veto?** Dasher ranks three gift ideas and shows how each fits the recipient. Compare two runs for the same home cook, one with “no kitchen gadgets” and one without.

For a budget of 40, the 15% stretch rule allows up to 46. Separate a recommendation above your preferred price from one that violates the stated exclusion. Treat displayed prices as estimates until checked.

Built for [Merry Shipmas](https://merryshipmas.com) (NERDCONF's Christmas hackathon), Open build challenge.
Live link: https://chenhuiyu.github.io/dasher/

![Dasher   /   From a wish list to a shortlist](docs/workflow-overview.svg)

## Try a constraint

[Open Dasher](https://chenhuiyu.github.io/dasher/). Pick a reader who enjoys cooking and set a budget. Run it once, add a kitchen item to the avoid-list, then compare the shortlist and rejection reasons. The budget rule allows a 15% stretch. Check the final price before using a recommendation.

## What it does

You describe the recipient — relationship, age, interests, budget, vibe, and what to avoid.
Dasher runs a visible multi-agent pipeline and returns:

- **Top 3 gift picks** with an agent score out of 100 and a per-criterion breakdown
  (interest fit / budget fit / vibe / originality)
- **The full reasoning trace**, including which gifts the Critic cut and why
- **A ready-to-copy card message**
- **A shareable link** that encodes the search, so a friend can open your exact results

## How the agent works

Dasher is a five-agent pipeline that runs **entirely in the browser** — no account, no server, no tracking:

1. **Profiler** — builds the recipient model from your inputs
2. **Constraint checker** — enforces budget (with a 15% stretch), the avoid-list, age fit,
   and the Christmas shipping deadline (days left changes its advice)
3. **Brainstormer** — filters a curated knowledge base of 74 gift ideas
4. **Critic** — scores every candidate (interest 40 + budget 25 + vibe 20 + originality 15),
   ranks them, and explains its rejections
5. **Card writer** — drafts a personalised card message

The trace shows the filters and ranking decisions made by the local engine. The engine is a
dependency-free module (`engine.js`) that runs identically in the browser and in Node,
which is how it's unit-tested (`node test.js`).

## Run it

```bash
# just open it
open index.html

# or serve it
python3 -m http.server 8000   # then visit http://localhost:8000

# run the engine tests
node test.js
```

## Deploy it (2 minutes)

Any static host works — the whole app is `index.html` + `engine.js`:

- **Cloudflare Pages**: dashboard → Workers & Pages → Create → Upload assets → drop this folder
- **GitHub Pages**: push to a repo → Settings → Pages → deploy from branch
- **Netlify Drop**: drag the folder onto app.netlify.com/drop

## Built by

Huiyu Chen — Machine Learning Engineer working on multimodal foundation models and AI agents.
Starting point: built new during the Merry Shipmas sprint (18 Dec 2026), no prior code reused.

---

[Project map · 项目地图](https://github.com/chenhuiyu/chenhuiyu.github.io#项目地图--project-map) · [Build an agent](https://github.com/chenhuiyu/agent-engineering-from-scratch) · [Research briefs](https://github.com/chenhuiyu/crewline)
