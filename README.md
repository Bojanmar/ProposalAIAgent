# Proposal Engineering Agent

Proposal Engineering Agent is a Next.js web app for proposal, pre-sales, and solution engineering teams. It ingests scope documents, analyzes them with OpenAI, and returns a structured proposal package that is easier to review, estimate, and hand off.

The product is intentionally not designed like a chatbot. The experience is focused on a proposal workflow:

- Import the scope document
- Add optional client context
- Run analysis
- Review structured requirements and proposal package outputs
- Export JSON or Markdown

## What This Version Does

- Accepts PDF and DOCX uploads
- Sends the selected file to `/api/analyze`
- Uses the OpenAI Responses API for document analysis
- Runs a two-phase analysis pipeline:
  - phase 1 extracts raw proposal signals from the file
  - phase 2 normalizes, deduplicates, and refines the final structured output
  - phase 3 drafts a proposal document preview from the structured analysis
- Returns structured JSON with:
  - analysis summary
  - requirements table
  - executive summary
  - deliverables
  - assumptions
  - exclusions
  - risks
  - open questions
  - proposal document preview
- Supports a built-in demo dataset when no local file is uploaded

## Demo Scenario

The embedded dataset is:

- `RFQ_Digital_Reporting_Platform.pdf`

It represents a client requesting a digital reporting platform with:

- Role-based access
- Dashboards
- Reporting exports
- Audit trail
- API integration
- Security requirements
- Implementation timeline
- User training
- Deployment environment clarification

## Environment Setup

Create a local env file from `.env.example` and provide your OpenAI API key:

```bash
cp .env.example .env.local
```

Then set:

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-5.4-mini
```

## Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js in your terminal.

## Key Files

- `src/app/page.tsx`: main route
- `src/app/api/analyze/route.ts`: live backend analysis route
- `src/components/proposal-engineering/app-shell.tsx`: primary app flow and upload UX
- `src/components/proposal-engineering/proposal-package-tabs.tsx`: pill-style proposal package presentation
- `src/components/proposal-engineering/requirements-table.tsx`: structured requirements table
- `src/lib/proposal-analysis.ts`: shared types, demo data, and export helpers

## Why OpenAI Here

This implementation uses the OpenAI Responses API because it supports:

- direct file inputs
- structured outputs
- JSON-schema-driven extraction
- a clean upgrade path to richer proposal automation

## Future Roadmap

Future versions can support:

- stronger PDF parsing and OCR fallback handling
- deeper LLM extraction and refinement passes
- confidence scoring calibration
- multi-document comparison
- proposal template generation
- CRM and proposal workflow integration
