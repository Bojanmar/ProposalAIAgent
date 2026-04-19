# Proposal Engineering Agent

AI agent for proposal engineering workflows.

Upload RFQs, SoWs, and technical scope documents, extract requirements and proposal signals, generate a structured proposal package, and finalize a proposal draft for delivery.

## GitHub About

Suggested repo description:

`AI agent for turning RFQs, SoWs, and technical scope documents into proposal-ready structured outputs and draft proposals.`

Suggested repo topics:

`ai-agent`, `nextjs`, `openai`, `typescript`, `proposal-automation`, `document-analysis`, `pre-sales`, `b2b-saas`

## Highlights

- Live OpenAI-powered document analysis
- Structured requirements extraction
- Proposal package generation
- Proposal draft creation and editing
- DOCX / PDF export flow
- Readiness scoring, activity log, and section regeneration

Proposal Engineering Agent is a polished MVP web app for proposal, pre-sales, and solution engineering workflows.

The product ingests scope material such as RFQs, SoWs, and technical specifications, analyzes them with OpenAI, and converts them into a proposal-ready structure:

- analysis summary
- normalized requirements
- deliverables
- assumptions
- exclusions
- risks
- open questions
- proposal draft preview
- finalization and export flow

The product is intentionally not a chatbot. It is designed as a focused proposal operations assistant with a clear workflow:

1. upload scope material
2. analyze the document
3. review structured outputs
4. finalize the proposal draft
5. export or hand off the proposal

---

## System Flow

```mermaid
flowchart TD
    A[User uploads RFQ / SoW / Scope doc] --> B[Frontend intake form]
    B --> C[POST /api/analyze]
    C --> D[Phase 1: raw extraction]
    D --> E[Phase 2: normalization]
    E --> F[Phase 3: proposal drafting]
    F --> G[Structured ProposalAnalysis JSON]
    G --> H[Analysis Summary]
    G --> I[Requirements Table]
    G --> J[Proposal Package]
    G --> K[Proposal Draft Preview]
    K --> L[Inline Editing]
    L --> M[DOCX / PDF / Email handoff]
```

## Domain Model

```mermaid
classDiagram
    class ProposalAnalysis {
      fileName
      clientNotes
      settings
      summary
      requirements[]
      proposalPackage
      proposalDocument
    }

    class Requirement {
      id
      requirement
      category
      priority
      sourceSection
      confidence
    }

    class ProposalPackage {
      executiveSummary
      deliverables[]
      assumptions[]
      exclusions[]
      risks[]
      openQuestions[]
    }

    class ProposalDocument {
      title
      subtitle
      preparedBy
      preparedFor
      proposalDate
      validityPeriod
      targetTimeline
      currency
      pricingBasis
      estimatedEffort[]
      estimatedTotalCost
      commercialSummary
      commercialNotes[]
      paymentSchedule[]
      changeControl[]
      approvals
      sections[]
    }

    class ProposalEstimateItem {
      role
      hourlyRate
      estimatedHours
      estimatedCost
    }

    class PaymentMilestone {
      label
      percentage
      description
    }

    ProposalAnalysis --> Requirement
    ProposalAnalysis --> ProposalPackage
    ProposalAnalysis --> ProposalDocument
    ProposalDocument --> ProposalEstimateItem
    ProposalDocument --> PaymentMilestone
```

---

## 1. Product Summary

### Core user value

- Faster proposal review
- More consistent technical scoping
- Better extraction of requirements and proposal signals
- Quicker movement from source document to client-ready draft

### What this MVP already does

- Accepts PDF and DOCX uploads
- Supports a built-in portfolio demo dataset
- Sends document input to a live `/api/analyze` route
- Uses OpenAI Responses API for structured extraction
- Runs a multi-phase analysis pipeline
- Produces typed structured JSON
- Renders a proposal package and proposal document preview
- Supports inline proposal editing
- Supports Word draft download
- Supports PDF print/download flow
- Supports email draft handoff using `mailto`
- Supports JSON and Markdown exports

### Demo scenario included

Embedded demo dataset:

- `RFQ_Digital_Reporting_Platform.pdf`

Scenario includes:

- role-based access
- dashboards
- reporting exports
- audit trail
- API integration
- security requirements
- implementation timeline
- training
- deployment clarification

---

## 2. Tech Stack

- Frontend: Next.js App Router + React + TypeScript
- UI: shadcn/ui-style component primitives
- Styling: Tailwind CSS
- Backend: Next.js Route Handler at `src/app/api/analyze/route.ts`
- AI: OpenAI Responses API
- Validation: Zod

### Why this stack

- Next.js keeps the MVP simple by combining UI and API in one project
- Zod gives typed structured outputs from the LLM pipeline
- OpenAI Responses API supports file inputs and structured parsing
- Tailwind + component primitives make the UI easy to extend later

---

## 3. User Experience Flow

### Primary workflow

1. User uploads a file or loads the built-in demo
2. User optionally adds client notes
3. User configures proposal context:
   - provider company
   - client company
   - target timeline
   - currency
   - hourly rate card
4. User clicks `Start Analysis`
5. App calls `/api/analyze`
6. Backend runs the AI extraction pipeline
7. Frontend renders:
   - analysis summary
   - structured requirements
   - proposal package
   - proposal draft
8. User refines the proposal in the inline editor
9. User delivers proposal through:
   - Word draft download
   - PDF print/download
   - email draft handoff

### UI sections

- Hero / Intake
- Analysis Summary
- Structured Requirements
- Proposal Package
- Proposal Draft
- Proposal Finalization
- Export Actions

---

## 4. Application Architecture

### Frontend

Main shell:

- `src/components/proposal-engineering/app-shell.tsx`

Responsibilities:

- intake flow
- upload interaction
- proposal setup inputs
- loading state
- error state
- workflow status UI
- finalization editor
- export and delivery actions

Display components:

- `analysis-summary-cards.tsx`
- `requirements-table.tsx`
- `proposal-package-tabs.tsx`
- `proposal-document-preview.tsx`

### Backend

API route:

- `src/app/api/analyze/route.ts`

Responsibilities:

- receive form data
- read uploaded file or use demo content
- call OpenAI
- validate structured AI responses with Zod
- return typed JSON to the frontend

### Shared domain layer

Shared types and helpers:

- `src/lib/proposal-analysis.ts`

Responsibilities:

- domain types
- demo data
- markdown export
- HTML proposal export builder
- email draft builder

---

## 5. Project Structure

```text
src/
  app/
    api/
      analyze/
        route.ts
    globals.css
    layout.tsx
    page.tsx

  components/
    proposal-engineering/
      analysis-summary-cards.tsx
      app-shell.tsx
      proposal-document-preview.tsx
      proposal-package-tabs.tsx
      requirements-table.tsx
    ui/
      badge.tsx
      button.tsx
      card.tsx
      input.tsx
      progress.tsx
      separator.tsx
      table.tsx
      tabs.tsx
      textarea.tsx

  lib/
    proposal-analysis.ts
    utils.ts
```

---

## 6. Analysis Pipeline

The backend currently uses a three-phase AI pipeline.

### Phase 1: Draft extraction

Goal:

- pull raw proposal signals from the document

Output includes:

- document overview
- extracted requirements
- draft proposal signals

### Phase 2: Normalization

Goal:

- deduplicate content
- tighten wording
- normalize structure
- assign requirement IDs
- calibrate confidence values

Output includes:

- final analysis summary
- requirements list
- proposal package

### Phase 3: Proposal drafting

Goal:

- turn structured analysis into a professional proposal draft preview

Output includes:

- title and subtitle
- proposal metadata
- pricing basis
- commercial summary
- estimated effort
- estimated total
- payment schedule
- change control
- approvals
- narrative document sections

---

## 7. Data Schemas

Below is the product-level domain model used by the frontend and backend.

### `Requirement`

```ts
type Requirement = {
  id: string;
  requirement: string;
  category:
    | "Technical"
    | "Integration"
    | "Data"
    | "Security"
    | "Infrastructure"
    | "Deliverable"
    | "Timeline"
    | "Compliance"
    | "Commercial Input";
  priority: "Critical" | "High" | "Medium" | "Low";
  sourceSection: string;
  confidence: number;
};
```

### `ProposalPackage`

```ts
type ProposalPackage = {
  executiveSummary: string;
  deliverables: string[];
  assumptions: string[];
  exclusions: string[];
  risks: string[];
  openQuestions: string[];
};
```

### `RateCardItem`

```ts
type RateCardItem = {
  role: string;
  hourlyRate: number;
};
```

### `ProposalEstimateItem`

```ts
type ProposalEstimateItem = {
  role: string;
  hourlyRate: number;
  estimatedHours: number;
  estimatedCost: number;
};
```

### `PaymentMilestone`

```ts
type PaymentMilestone = {
  label: string;
  percentage: number;
  description: string;
};
```

### `ProposalDocument`

```ts
type ProposalDocument = {
  title: string;
  subtitle: string;
  preparedBy: string;
  preparedFor: string;
  proposalDate: string;
  validityPeriod: string;
  targetTimeline: string;
  currency: string;
  rateCard: RateCardItem[];
  pricingBasis: string;
  estimatedEffort: ProposalEstimateItem[];
  estimatedTotalCost: number;
  commercialSummary: string;
  commercialNotes: string[];
  paymentSchedule: PaymentMilestone[];
  changeControl: string[];
  approvals: {
    providerSigner: string;
    clientSigner: string;
    nextStep: string;
  };
  sections: {
    heading: string;
    body: string[];
  }[];
};
```

### `ProposalAnalysis`

```ts
type ProposalAnalysis = {
  fileName: string;
  clientNotes: string;
  settings: {
    providerCompany: string;
    clientCompany: string;
    targetTimeline: string;
    currency: string;
    rateCard: RateCardItem[];
  };
  summary: {
    documentType: string;
    detectedProjectType: string;
    scopeComplexity: "Low" | "Medium" | "Medium-High" | "High";
    extractedRequirementsCount: number;
    openQuestionsCount: number;
  };
  requirements: Requirement[];
  proposalPackage: ProposalPackage;
  proposalDocument: ProposalDocument;
};
```

---

## 8. API Contract

### Route

`POST /api/analyze`

### Request

Multipart form data with:

- `file` optional
- `fileName`
- `clientNotes`
- `providerCompany`
- `clientCompany`
- `targetTimeline`
- `currency`
- `rateCard` as JSON string

### Response shape

```json
{
  "status": "success",
  "analysisId": "string",
  "generatedAt": "ISO date",
  "sourceDocument": "string",
  "data": {
    "fileName": "string",
    "clientNotes": "string",
    "settings": {},
    "summary": {},
    "requirements": [],
    "proposalPackage": {},
    "proposalDocument": {}
  }
}
```

---

## 9. Proposal Finalization Layer

The product now includes a finalization studio on top of the AI draft.

### Editable fields

- proposal title
- proposal subtitle
- pricing basis
- commercial summary
- narrative sections

### Delivery options

- `Download Word Draft`
- `Download PDF`
- `Open Email Draft`

### Implementation note

Email sending is intentionally not implemented through a backend API in this MVP.

Instead:

- the app opens a local mail draft using `mailto`
- this keeps the workflow simple and demo-friendly
- it avoids introducing mail provider setup or secret management

---

## 10. Demo-Ready UX Details

This repository includes a few intentionally product-facing touches:

- `Load Portfolio Demo` shortcut
- workflow status pills
- live loading states
- clear section boundaries
- inline finalization editor
- delivery actions for real handoff behavior

These details matter because they make the product feel like a real internal tool rather than a static design mock.

---

## 11. Local Development

### Install

```bash
npm install
```

### Run

```bash
npm run dev
```

### Open locally

Usually:

```bash
http://localhost:3000
```

If that port is occupied, Next.js may move to:

```bash
http://localhost:3001
```

---

## 12. Environment Variables

Create `.env.local` and add:

```bash
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5.4-mini
```

### Important

- Never commit `.env.local`
- Rotate your OpenAI key before sharing if it was ever exposed
- Use platform environment variables for production deployment

---

## 13. Deployment Notes

This project is well-suited for Vercel deployment because:

- it is already a Next.js app
- it uses Route Handlers for the API layer
- it depends on simple environment variables
- it has no database requirement in the MVP phase

Deployment checklist:

1. push repo to GitHub
2. import repo into Vercel
3. add `OPENAI_API_KEY`
4. optionally add `OPENAI_MODEL`
5. deploy

---

## 14. What Makes This Useful as a Portfolio Project

This project demonstrates:

- AI product thinking
- structured LLM extraction
- full-stack implementation
- workflow UX design
- B2B SaaS interface design
- typed API contracts
- document-to-proposal transformation

In other words, it is not just “an AI UI”. It shows:

- a real business use case
- a real operating flow
- a realistic document analysis pipeline
- a meaningful final artifact

That makes it suitable for:

- LinkedIn showcase
- product portfolio
- freelance/agency case study
- pre-sales automation concept demo

---

## 15. Current Limitations

This is still an MVP, so a few things are intentionally lightweight:

- no database persistence
- no authentication
- no true `.docx` generation yet
- PDF export uses browser print flow
- no direct email sending backend
- no multi-document orchestration
- no advanced OCR fallback for weak PDFs

These are acceptable tradeoffs for a focused, demo-ready version.

---

## 16. Future Roadmap

Future versions can add:

- stronger PDF parsing
- OCR fallback
- true `.docx` generation
- direct PDF generation server-side
- proposal template variants
- multi-document comparison
- version history
- saved workspaces
- CRM integration
- approval workflows
- real outbound email sending
- proposal analytics and usage logging

---

## 17. Key Files

- `src/app/page.tsx`
  App entry point

- `src/app/api/analyze/route.ts`
  AI analysis pipeline and response contract

- `src/components/proposal-engineering/app-shell.tsx`
  Main product workflow and finalization UX

- `src/components/proposal-engineering/proposal-document-preview.tsx`
  Proposal document visual preview

- `src/components/proposal-engineering/proposal-package-tabs.tsx`
  Proposal package pill/tabs section

- `src/components/proposal-engineering/requirements-table.tsx`
  Structured requirements table

- `src/lib/proposal-analysis.ts`
  Shared domain types, demo data, and export helpers

---

## 18. Suggested Next Steps

If you want to keep evolving this after the MVP, the highest-leverage next steps are:

1. true `.docx` export
2. persistent saved analyses
3. document comparison
4. proposal template generation
5. deployment on Vercel with a production URL

---

## 19. License / Usage

This repository is currently positioned as a portfolio/demo project.

If you plan to turn it into a production application, the next milestone should be:

- secure deployment
- environment hardening
- better file validation
- persistent storage
- formal export/document generation
