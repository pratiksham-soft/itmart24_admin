# Start here - no technical knowledge needed

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; provider observations retain their own dates.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - The small picture

ITMart24 helps people find and compare technology products. Imagine a library with cards about software, hosting and cloud services. A visitor reads a card, compares choices, then may go to a provider's website. ITMart24 currently sells **zero** products directly. A price on a card does not mean ITMart24 takes the payment.

A website is a set of pages you open in a browser. Google Search helps people find pages. **Organic traffic** means visitors arriving through unpaid search results. **SEO** means helping a search engine understand useful pages and helping people choose the right result. It is not buying advertisements.

Google uses a crawler, often called Googlebot, to visit pages. Crawling is the visit. Indexing is putting a page in Google's searchable library. Ranking is deciding where that page appears for a question. A page can be crawled but not indexed. An indexed page can rank poorly. A correction can help Google understand a page without producing immediate traffic growth.

A **keyword** is a person's search, such as "WordPress hosting alternatives". An **impression** means Google displayed a result from ITMart24. A **click** means someone selected that result. **CTR** is clicks divided by impressions: 2 clicks from 100 impressions means 2%. **Average position** summarizes the reported result positions; it is not a promise that every person saw the same rank.

Search Console is Google's search report card. Analytics is the website's visit counter. Clarity, when access and delivery are established, helps explain how people use pages through heatmaps and recordings. An audit is a careful check using evidence. Structured data is a machine-readable label describing a page; a label must tell the truth.

An **API** is a doorway that lets a program ask another service for information. An **MCP server** is an adapter that lets an AI agent use an existing doorway. Codex is an AI coding agent; OpenCode is the owner's primary agent for large implementation work. ChatGPT helps with interpretation, strategy and requirements. They should share this knowledge base, not independently rebuild the same tools.

```mermaid
flowchart LR
 Search[Search Console: search appearances and clicks] --> Evidence[Saved evidence and reports]
 Visits[GA4: visits and events] --> Evidence
 Pages[Technical SEO and browser tools: page behavior] --> Evidence
 Speed[Performance tools: speed] --> Evidence
 Evidence --> Decision[Choose one supported improvement]
 Decision --> Approval[Implement and verify within authorization]
 Approval --> Measure[Measure actual results after release]
```

## Level 2 - Your first five minutes

1. Read this page, then the project overview.
2. Open PROJECT_STATE.json or QUICK-CONTEXT.md to learn the last evidence-supported state.
3. Choose a task using the task-to-tool router. For Google organic clicks, choose Search Console; for website sessions, choose GA4.
4. Ask an agent: "Read the SEO-Agents knowledge base. Find the existing report for this question before collecting new data. Tell me its dates and limits."
5. Read the newest relevant receipt, not just the oldest audit. Do not run a command or authorize a deployment merely because it appears in a guide.

If a visitor selects Get Now and leaves for a vendor, that is an outbound referral action. It is not proof of a purchase, affiliate commission or recognized revenue. A purchase-named event can be misconfigured. Verified business outcomes need reliable server or partner records.

Suggested order: README -> this guide -> project overview -> tools inventory -> one how-to guide -> current state and pending roadmap. Developers then read the relevant server reference and security rules; agents also read the handoff.

## Level 3 - How to read evidence

There are seven configured SEO MCP servers exposing 102 tools as of this documentation session. A held Clarity package is separately installed but not configured. Tool discovery proves the name/schema is exposed, not that today's credentials/provider connection work. "Locally implemented", "uploaded", "production deployed", and "hosted behavior verified" are different states.

Every useful report must identify its source, exact date range, timezone, filters, retrieval date and limitations. A missing query row does not mean nobody searched. A blocked automated request does not prove Googlebot or ordinary visitors are blocked. A passing offline fixture does not prove Shopify rendered the same output. No documentation sentence guarantees rankings or revenue.
