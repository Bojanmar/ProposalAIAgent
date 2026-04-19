export type RequirementCategory =
  | "Technical"
  | "Integration"
  | "Data"
  | "Security"
  | "Infrastructure"
  | "Deliverable"
  | "Timeline"
  | "Compliance"
  | "Commercial Input";

export type RequirementPriority = "Critical" | "High" | "Medium" | "Low";
export type ScopeComplexity = "Low" | "Medium" | "Medium-High" | "High";

export type Requirement = {
  id: string;
  requirement: string;
  category: RequirementCategory;
  priority: RequirementPriority;
  sourceSection: string;
  confidence: number;
};

export type ProposalPackage = {
  executiveSummary: string;
  deliverables: string[];
  assumptions: string[];
  exclusions: string[];
  risks: string[];
  openQuestions: string[];
};

export type RateCardItem = {
  role: string;
  hourlyRate: number;
};

export type ProposalSettings = {
  providerCompany: string;
  clientCompany: string;
  targetTimeline: string;
  currency: string;
  rateCard: RateCardItem[];
};

export type ProposalDocumentSection = {
  heading: string;
  body: string[];
};

export type ProposalEstimateItem = {
  role: string;
  hourlyRate: number;
  estimatedHours: number;
  estimatedCost: number;
};

export type PaymentMilestone = {
  label: string;
  percentage: number;
  description: string;
};

export type ProposalDocument = {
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
  sections: ProposalDocumentSection[];
};

export type AnalysisSummary = {
  documentType: string;
  detectedProjectType: string;
  scopeComplexity: ScopeComplexity;
  extractedRequirementsCount: number;
  openQuestionsCount: number;
};

export type ProposalAnalysis = {
  fileName: string;
  clientNotes: string;
  settings: ProposalSettings;
  summary: AnalysisSummary;
  requirements: Requirement[];
  proposalPackage: ProposalPackage;
  proposalDocument: ProposalDocument;
};

export const demoFileName = "RFQ_Digital_Reporting_Platform.pdf";

export const demoDocumentContents = `
Request for Quotation: Digital Reporting Platform

Client overview:
The client is seeking a digital reporting platform to centralize operational and executive reporting for internal teams and leadership stakeholders.

Business goals:
- Improve reporting consistency across departments
- Reduce manual spreadsheet-based reporting
- Provide auditable user activity and report generation history
- Enable faster decision-making using dashboards and exported reports

Functional requirements:
- Support role-based access for administrators, managers, analysts, and read-only users
- Provide configurable dashboards with summary and drill-down reporting
- Enable users to export reports to PDF, XLSX, and CSV
- Maintain an audit trail for user logins, report access, report execution, and administrative configuration changes
- Integrate with external systems via API for inbound data and outbound report consumption
- Allow report filtering by business unit, time range, and reporting dimension
- Provide administrator configuration for report templates and KPI definitions

Security requirements:
- Enforce encryption in transit and at rest
- Support access logging and password policy alignment with enterprise standards
- Clarify whether SSO integration is required and which identity provider applies

Delivery and operations:
- Implementation timeline should include discovery, configuration, testing, training, and go-live
- User training is required for administrators and business users
- Deployment environment has not been finalized and may be client-hosted, vendor-hosted, or hybrid
- Client expects proposal assumptions, exclusions, risks, and open questions to be clearly identified

Commercial notes:
- Proposal should identify scope boundaries and any post-go-live support assumptions
`;

export const defaultProposalSettings: ProposalSettings = {
  providerCompany: "Northstar Delivery Labs",
  clientCompany: "Asteron Retail Group",
  targetTimeline: "10-12 weeks from project kickoff",
  currency: "EUR",
  rateCard: [
    { role: "Project Manager", hourlyRate: 110 },
    { role: "Solution Architect", hourlyRate: 135 },
    { role: "Senior Engineer", hourlyRate: 120 },
    { role: "QA Engineer", hourlyRate: 85 },
  ],
};

export const demoAnalysis: ProposalAnalysis = {
  fileName: demoFileName,
  clientNotes:
    "Client wants a secure reporting platform with dashboarding, exports, and API connectivity. Clarify hosting model, identity provider, and implementation deadlines before drafting the final proposal.",
  settings: defaultProposalSettings,
  summary: {
    documentType: "RFQ / Digital Platform Scope",
    detectedProjectType: "Enterprise Reporting & Analytics Platform",
    scopeComplexity: "Medium-High",
    extractedRequirementsCount: 15,
    openQuestionsCount: 5,
  },
  requirements: [
    {
      id: "REQ-001",
      requirement:
        "Provide role-based access controls with separate permissions for administrators, managers, analysts, and read-only users.",
      category: "Security",
      priority: "Critical",
      sourceSection: "Functional requirements",
      confidence: 0.97,
    },
    {
      id: "REQ-002",
      requirement:
        "Deliver configurable executive and operational dashboards with drill-down capability for business units and reporting periods.",
      category: "Technical",
      priority: "High",
      sourceSection: "Functional requirements",
      confidence: 0.95,
    },
    {
      id: "REQ-003",
      requirement:
        "Support export of reports to PDF, XLSX, and CSV while preserving filters and date selections.",
      category: "Deliverable",
      priority: "High",
      sourceSection: "Functional requirements",
      confidence: 0.96,
    },
    {
      id: "REQ-004",
      requirement:
        "Maintain an audit trail for user logins, report execution, data edits, and administrative configuration changes.",
      category: "Compliance",
      priority: "Critical",
      sourceSection: "Functional requirements",
      confidence: 0.98,
    },
    {
      id: "REQ-005",
      requirement:
        "Integrate with client systems through REST APIs for inbound operational data and outbound report consumption.",
      category: "Integration",
      priority: "Critical",
      sourceSection: "Functional requirements",
      confidence: 0.94,
    },
    {
      id: "REQ-006",
      requirement:
        "Define the expected data ingestion frequency, validation rules, and error handling for source system imports.",
      category: "Data",
      priority: "High",
      sourceSection: "Functional requirements",
      confidence: 0.88,
    },
    {
      id: "REQ-007",
      requirement:
        "Meet client security controls for encryption in transit, encryption at rest, password policy, and access logging.",
      category: "Security",
      priority: "Critical",
      sourceSection: "Security requirements",
      confidence: 0.97,
    },
    {
      id: "REQ-008",
      requirement:
        "Clarify whether deployment is expected in client-managed infrastructure, vendor-managed cloud, or a hybrid environment.",
      category: "Infrastructure",
      priority: "High",
      sourceSection: "Delivery and operations",
      confidence: 0.84,
    },
    {
      id: "REQ-009",
      requirement:
        "Provide implementation milestones covering discovery, build, testing, training, and go-live within the requested timeline window.",
      category: "Timeline",
      priority: "High",
      sourceSection: "Delivery and operations",
      confidence: 0.92,
    },
    {
      id: "REQ-010",
      requirement:
        "Deliver administrator and end-user training materials, plus at least two remote enablement sessions.",
      category: "Deliverable",
      priority: "Medium",
      sourceSection: "Delivery and operations",
      confidence: 0.93,
    },
    {
      id: "REQ-011",
      requirement:
        "Support configurable KPI definitions and report templates so the client can adapt reporting views without code changes.",
      category: "Technical",
      priority: "Medium",
      sourceSection: "Functional requirements",
      confidence: 0.9,
    },
    {
      id: "REQ-012",
      requirement:
        "Document non-functional expectations for performance, including concurrent user load and dashboard refresh times.",
      category: "Infrastructure",
      priority: "Medium",
      sourceSection: "Business goals",
      confidence: 0.82,
    },
    {
      id: "REQ-013",
      requirement:
        "Identify compliance or data residency obligations that apply to stored reporting data and audit records.",
      category: "Compliance",
      priority: "High",
      sourceSection: "Security requirements",
      confidence: 0.81,
    },
    {
      id: "REQ-014",
      requirement:
        "Confirm whether commercial pricing should include post-go-live support, managed services, and environment costs.",
      category: "Commercial Input",
      priority: "Medium",
      sourceSection: "Commercial notes",
      confidence: 0.79,
    },
    {
      id: "REQ-015",
      requirement:
        "Establish acceptance criteria for dashboards, exports, integrations, and audit logging before proposal finalization.",
      category: "Deliverable",
      priority: "High",
      sourceSection: "Commercial notes",
      confidence: 0.9,
    },
  ],
  proposalPackage: {
    executiveSummary:
      "The client is seeking a secure digital reporting platform that consolidates dashboarding, exportable reports, auditability, and API-based system integration into a proposal-ready delivery scope. The opportunity is well defined at the feature level, but the final solution approach depends on clarifying deployment ownership, data exchange assumptions, and the implementation schedule.",
    deliverables: [
      "Solution scope document with functional and non-functional requirements baseline",
      "Role-based reporting platform with configurable dashboards and report views",
      "Report export module supporting PDF, XLSX, and CSV outputs",
      "API integration layer for inbound source data and outbound report access",
      "Audit trail and security controls documentation",
      "Implementation plan with milestone schedule and cutover approach",
      "Training pack with administrator guide, end-user guide, and enablement sessions",
    ],
    assumptions: [
      "Client will provide timely access to source system API documentation and sample payloads.",
      "Identity and access management can be integrated with an existing client directory or SSO provider.",
      "Dashboard KPIs and report definitions will be finalized during discovery without major scope expansion.",
      "A single production environment and one non-production environment are sufficient for the initial implementation.",
      "Client subject matter experts will be available for validation workshops and UAT feedback.",
    ],
    exclusions: [
      "Custom BI model development beyond the reporting scope described in the RFQ",
      "Replacement of upstream source systems or remediation of legacy data quality issues",
      "24/7 managed support services unless explicitly added to the commercial response",
      "Mobile native application development",
    ],
    risks: [
      "Deployment model uncertainty may affect architecture choice, security design, and infrastructure pricing.",
      "Incomplete API specifications could delay integration sizing and create estimate variance.",
      "Undefined performance targets may result in rework during non-functional validation.",
      "Late confirmation of compliance and data residency constraints could alter hosting recommendations.",
      "Compressed implementation timeline may reduce room for phased rollout and structured user training.",
    ],
    openQuestions: [
      "Which deployment model is preferred: client-hosted, vendor-hosted cloud, or hybrid?",
      "Does the client require SSO integration, and if so which identity provider should be supported?",
      "What are the expected data refresh frequencies for each reporting domain?",
      "Are there formal data residency, regulatory, or internal security standards that must be satisfied?",
      "What is the target go-live date and are phased releases acceptable?",
    ],
  },
  proposalDocument: {
    title: "Proposal Draft: Digital Reporting Platform",
    subtitle:
      "Prepared from extracted scope inputs for proposal engineering review.",
    preparedBy: defaultProposalSettings.providerCompany,
    preparedFor: defaultProposalSettings.clientCompany,
    proposalDate: "2026-04-19",
    validityPeriod: "30 calendar days from issue date",
    targetTimeline: defaultProposalSettings.targetTimeline,
    currency: defaultProposalSettings.currency,
    rateCard: defaultProposalSettings.rateCard,
    pricingBasis:
      "Indicative time and materials engagement based on the role mix below.",
    estimatedEffort: [
      {
        role: "Project Manager",
        hourlyRate: 110,
        estimatedHours: 42,
        estimatedCost: 4620,
      },
      {
        role: "Solution Architect",
        hourlyRate: 135,
        estimatedHours: 38,
        estimatedCost: 5130,
      },
      {
        role: "Senior Engineer",
        hourlyRate: 120,
        estimatedHours: 184,
        estimatedCost: 22080,
      },
      {
        role: "QA Engineer",
        hourlyRate: 85,
        estimatedHours: 64,
        estimatedCost: 5440,
      },
    ],
    estimatedTotalCost: 37270,
    commercialSummary:
      "Commercials are proposed on a time-and-materials basis using the indicative role-based rate card and effort mix below. This creates an initial budgetary envelope for discovery, architecture, build, QA, enablement, and proposal management.",
    commercialNotes: [
      "Estimate excludes taxes, third-party software licensing, infrastructure hosting, and any client-side procurement costs.",
      "Final commercials should be confirmed after deployment ownership, identity integration, and source API readiness are validated.",
      "Any material scope expansion, additional integrations, or accelerated delivery schedule would require estimate revision.",
    ],
    paymentSchedule: [
      {
        label: "Mobilization and discovery kickoff",
        percentage: 20,
        description:
          "Payable at project initiation to cover discovery planning, stakeholder alignment, and solution baseline definition.",
      },
      {
        label: "Architecture and delivery design sign-off",
        percentage: 30,
        description:
          "Payable once the target solution approach, integration strategy, and implementation plan are approved.",
      },
      {
        label: "Build, QA, and training completion",
        percentage: 35,
        description:
          "Payable on completion of core configuration, test execution, and administrator and end-user enablement.",
      },
      {
        label: "Go-live readiness and handover",
        percentage: 15,
        description:
          "Payable at final deployment readiness review, handover, and formal transition into operational ownership.",
      },
    ],
    changeControl: [
      "Any requirement, integration, timeline, or compliance change that materially affects delivery effort will be assessed through a formal change request.",
      "Approved change requests may update commercials, milestone dates, staffing assumptions, and the final statement of work.",
      "Scope items not explicitly included in this proposal draft should be treated as out of scope until confirmed in writing.",
    ],
    approvals: {
      providerSigner: "Delivery Director, Northstar Delivery Labs",
      clientSigner: "Program Sponsor, Asteron Retail Group",
      nextStep:
        "Review commercial assumptions, resolve open questions, and confirm whether this draft should progress into a final proposal and statement of work.",
    },
    sections: [
      {
        heading: "1. Opportunity Overview",
        body: [
          "The client is seeking a secure digital reporting platform that centralizes dashboards, exports, and auditability into a proposal-ready delivery scope.",
          "The opportunity is strong from a functional perspective, but deployment ownership, identity integration, and timeline expectations still need confirmation before final commercial submission.",
        ],
      },
      {
        heading: "2. Proposed Scope",
        body: [
          "The proposed solution includes role-based access control, configurable dashboards, report exports, audit trail coverage, and API-based integration support.",
          "Scope also includes implementation planning, administrative configuration support, and enablement for both business and administrator user groups.",
        ],
      },
      {
        heading: "3. Key Deliverables",
        body: [
          "Solution scope baseline, reporting platform configuration, export capability, API integration layer, audit and security documentation, implementation plan, and training materials.",
        ],
      },
      {
        heading: "4. Assumptions and Dependencies",
        body: [
          "The proposal assumes timely access to source system documentation, SME availability, and stable KPI definitions during discovery.",
          "It also assumes that the client will confirm the hosting approach, identity model, and non-functional expectations before delivery planning is finalized.",
        ],
      },
      {
        heading: "5. Risks and Clarifications",
        body: [
          "Primary risks include incomplete integration detail, unclear hosting expectations, and late confirmation of compliance constraints.",
          "Open questions should be resolved before final proposal issue, especially around SSO, refresh frequencies, deployment model, and target go-live date.",
        ],
      },
      {
        heading: "6. Recommended Next Step",
        body: [
          "Validate open questions with the client, confirm deployment and security assumptions, and then finalize effort estimates and commercial boundaries for the proposal.",
        ],
      },
    ],
  },
};

export const mockJsonResponse = {
  status: "success",
  analysisId: "analysis_demo_001",
  generatedAt: "2026-04-19T08:30:00.000Z",
  sourceDocument: demoAnalysis.fileName,
  data: demoAnalysis,
};

export function cloneProposalAnalysis(analysis: ProposalAnalysis): ProposalAnalysis {
  return JSON.parse(JSON.stringify(analysis)) as ProposalAnalysis;
}

export function buildProposalEmail(analysis: ProposalAnalysis) {
  return [
    `Proposal: ${analysis.proposalDocument.title}`,
    ``,
    `Prepared by: ${analysis.proposalDocument.preparedBy}`,
    `Prepared for: ${analysis.proposalDocument.preparedFor}`,
    `Target timeline: ${analysis.proposalDocument.targetTimeline}`,
    `Estimated total: ${analysis.proposalDocument.currency} ${analysis.proposalDocument.estimatedTotalCost}`,
    ``,
    `Executive summary:`,
    analysis.proposalPackage.executiveSummary,
    ``,
    `Next step:`,
    analysis.proposalDocument.approvals.nextStep,
  ].join("\n");
}

export function buildProposalHtmlDocument(analysis: ProposalAnalysis) {
  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: analysis.proposalDocument.currency,
    maximumFractionDigits: 0,
  });

  const estimateRows = analysis.proposalDocument.estimatedEffort
    .map(
      (item) => `
        <tr>
          <td>${item.role}</td>
          <td>${currencyFormatter.format(item.hourlyRate)}/hr</td>
          <td>${item.estimatedHours} hrs</td>
          <td>${currencyFormatter.format(item.estimatedCost)}</td>
        </tr>
      `
    )
    .join("");

  const paymentRows = analysis.proposalDocument.paymentSchedule
    .map(
      (item) => `
        <tr>
          <td>${item.label}</td>
          <td>${item.percentage}%</td>
          <td>${item.description}</td>
        </tr>
      `
    )
    .join("");

  const listBlock = (items: string[]) =>
    `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

  const sections = analysis.proposalDocument.sections
    .map(
      (section) => `
        <section>
          <h3>${section.heading}</h3>
          ${section.body.map((paragraph) => `<p>${paragraph}</p>`).join("")}
        </section>
      `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${analysis.proposalDocument.title}</title>
    <style>
      body {
        font-family: Arial, Helvetica, sans-serif;
        color: #1f2937;
        margin: 40px;
        line-height: 1.55;
      }
      h1, h2, h3 { color: #10231a; margin-bottom: 10px; }
      h1 { font-size: 28px; }
      h2 { font-size: 18px; margin-top: 28px; }
      h3 { font-size: 16px; margin-top: 24px; }
      p { margin: 0 0 12px; }
      .hero {
        border: 1px solid #d5ded7;
        padding: 24px;
        border-radius: 18px;
        background: #f8fbf9;
      }
      .meta {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-top: 18px;
      }
      .meta-card {
        border: 1px solid #dfe7e1;
        border-radius: 14px;
        padding: 14px;
        background: #ffffff;
      }
      .eyebrow {
        font-size: 11px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #66756d;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 12px;
      }
      th, td {
        border: 1px solid #dfe7e1;
        padding: 10px;
        text-align: left;
        vertical-align: top;
      }
      th { background: #eef3ef; }
      ul { padding-left: 20px; }
      .signature {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .signature-card {
        border: 1px solid #dfe7e1;
        border-radius: 14px;
        padding: 14px;
      }
    </style>
  </head>
  <body>
    <div class="hero">
      <div class="eyebrow">Proposal Document</div>
      <h1>${analysis.proposalDocument.title}</h1>
      <p>${analysis.proposalDocument.subtitle}</p>
      <div class="meta">
        <div class="meta-card"><div class="eyebrow">Prepared By</div><strong>${analysis.proposalDocument.preparedBy}</strong></div>
        <div class="meta-card"><div class="eyebrow">Prepared For</div><strong>${analysis.proposalDocument.preparedFor}</strong></div>
        <div class="meta-card"><div class="eyebrow">Target Timeline</div><strong>${analysis.proposalDocument.targetTimeline}</strong></div>
      </div>
    </div>

    <h2>Commercial Summary</h2>
    <p><strong>${analysis.proposalDocument.pricingBasis}</strong></p>
    <p>${analysis.proposalDocument.commercialSummary}</p>
    <p><strong>Estimated Total:</strong> ${currencyFormatter.format(analysis.proposalDocument.estimatedTotalCost)}</p>

    <h2>Effort and Pricing</h2>
    <table>
      <thead>
        <tr>
          <th>Role</th>
          <th>Rate</th>
          <th>Estimated Hours</th>
          <th>Estimated Cost</th>
        </tr>
      </thead>
      <tbody>
        ${estimateRows}
      </tbody>
    </table>

    <h2>Payment Schedule</h2>
    <table>
      <thead>
        <tr>
          <th>Milestone</th>
          <th>Percentage</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        ${paymentRows}
      </tbody>
    </table>

    <h2>Commercial Notes</h2>
    ${listBlock(analysis.proposalDocument.commercialNotes)}

    <h2>Change Control</h2>
    ${listBlock(analysis.proposalDocument.changeControl)}

    <h2>Proposal Narrative</h2>
    ${sections}

    <h2>Approvals</h2>
    <div class="signature">
      <div class="signature-card">
        <div class="eyebrow">Provider Signatory</div>
        <p><strong>${analysis.proposalDocument.approvals.providerSigner}</strong></p>
      </div>
      <div class="signature-card">
        <div class="eyebrow">Client Signatory</div>
        <p><strong>${analysis.proposalDocument.approvals.clientSigner}</strong></p>
      </div>
    </div>
    <p><strong>Next Step:</strong> ${analysis.proposalDocument.approvals.nextStep}</p>
  </body>
</html>
`;
}

export function buildMarkdownExport(analysis: ProposalAnalysis) {
  const requirements = analysis.requirements
    .map(
      (item) =>
        `| ${item.id} | ${item.requirement} | ${item.category} | ${item.priority} | ${item.sourceSection} | ${Math.round(item.confidence * 100)}% |`
    )
    .join("\n");

  const renderList = (items: string[]) =>
    items.map((item) => `- ${item}`).join("\n");

  return `# Proposal Engineering Agent Output

## Source Document
- File: ${analysis.fileName}
- Prepared By: ${analysis.proposalDocument.preparedBy}
- Prepared For: ${analysis.proposalDocument.preparedFor}
- Target Timeline: ${analysis.proposalDocument.targetTimeline}

## Analysis Summary
- Document Type: ${analysis.summary.documentType}
- Detected Project Type: ${analysis.summary.detectedProjectType}
- Scope Complexity: ${analysis.summary.scopeComplexity}
- Extracted Requirements Count: ${analysis.summary.extractedRequirementsCount}
- Open Questions Count: ${analysis.summary.openQuestionsCount}

## Executive Summary
${analysis.proposalPackage.executiveSummary}

## Structured Requirements
| ID | Requirement | Category | Priority | Source Section | Confidence |
| --- | --- | --- | --- | --- | --- |
${requirements}

## Deliverables
${renderList(analysis.proposalPackage.deliverables)}

## Assumptions
${renderList(analysis.proposalPackage.assumptions)}

## Exclusions
${renderList(analysis.proposalPackage.exclusions)}

## Risks
${renderList(analysis.proposalPackage.risks)}

## Open Questions
${renderList(analysis.proposalPackage.openQuestions)}

## Proposal Draft
- Title: ${analysis.proposalDocument.title}
- Subtitle: ${analysis.proposalDocument.subtitle}
- Proposal Date: ${analysis.proposalDocument.proposalDate}
- Proposal Validity: ${analysis.proposalDocument.validityPeriod}
- Pricing Basis: ${analysis.proposalDocument.pricingBasis}
- Commercial Model: ${analysis.proposalDocument.commercialSummary}

## Rate Card
${analysis.proposalDocument.rateCard
  .map(
    (item) =>
      `- ${item.role}: ${analysis.proposalDocument.currency} ${item.hourlyRate}/hour`
  )
  .join("\n")}

## Estimated Effort
${analysis.proposalDocument.estimatedEffort
  .map(
    (item) =>
      `- ${item.role}: ${item.estimatedHours} hours x ${analysis.proposalDocument.currency} ${item.hourlyRate}/hour = ${analysis.proposalDocument.currency} ${item.estimatedCost}`
  )
  .join("\n")}

- Estimated Total: ${analysis.proposalDocument.currency} ${analysis.proposalDocument.estimatedTotalCost}

## Commercial Notes
${renderList(analysis.proposalDocument.commercialNotes)}

## Payment Schedule
${analysis.proposalDocument.paymentSchedule
  .map(
    (item) => `- ${item.label} (${item.percentage}%): ${item.description}`
  )
  .join("\n")}

## Change Control
${renderList(analysis.proposalDocument.changeControl)}

## Approvals
- Provider Signatory: ${analysis.proposalDocument.approvals.providerSigner}
- Client Signatory: ${analysis.proposalDocument.approvals.clientSigner}
- Next Step: ${analysis.proposalDocument.approvals.nextStep}

${analysis.proposalDocument.sections
  .map(
    (section) =>
      `### ${section.heading}\n${section.body.map((line) => `- ${line}`).join("\n")}`
  )
  .join("\n\n")}
`;
}
