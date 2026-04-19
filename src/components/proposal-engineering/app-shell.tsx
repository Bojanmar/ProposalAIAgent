"use client";

import {
  type ChangeEvent,
  type ReactNode,
  startTransition,
  useRef,
  useState,
} from "react";
import {
  CheckCircle2,
  Download,
  FileDown,
  FileJson,
  FileOutput,
  History,
  Mail,
  FileStack,
  FileText,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  FilePenLine,
} from "lucide-react";
import {
  AlignmentType,
  Document as DocxDocument,
  HeadingLevel,
  Packer,
  Paragraph,
  Table as DocxTable,
  TableCell as DocxTableCell,
  TableRow as DocxTableRow,
  TextRun,
  WidthType,
} from "docx";

import { AnalysisSummaryCards } from "@/components/proposal-engineering/analysis-summary-cards";
import { ProposalDocumentPreview } from "@/components/proposal-engineering/proposal-document-preview";
import { ProposalPackageTabs } from "@/components/proposal-engineering/proposal-package-tabs";
import { RequirementsTable } from "@/components/proposal-engineering/requirements-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  buildMarkdownExport,
  buildProposalEmail,
  buildProposalHtmlDocument,
  demoAnalysis,
  demoFileName,
  defaultProposalSettings,
  mockJsonResponse,
  type RateCardItem,
  type ProposalAnalysis,
} from "@/lib/proposal-analysis";
import { Input } from "@/components/ui/input";

type ExportFormat = "json" | "markdown";

type AnalysisApiResponse = {
  status: string;
  analysisId: string;
  generatedAt: string;
  sourceDocument: string;
  data: ProposalAnalysis;
};

type WorkflowStatus = "ready" | "analyzing" | "analyzed" | "finalized";
type RecentRun = {
  id: string;
  fileName: string;
  generatedAt: string;
  documentType: string;
  readinessLabel: string;
};

const loadingMessages = [
  "Uploading document",
  "Phase 1: extracting proposal signals",
  "Phase 2: refining and normalizing output",
  "Phase 3: drafting proposal document",
];

const progressStep = 100 / loadingMessages.length;
const workflowSteps = [
  {
    key: "upload",
    title: "Upload Scope",
    description: "RFQ, SoW, or technical specification.",
  },
  {
    key: "analyze",
    title: "AI Analysis",
    description: "Requirements, package, and proposal draft generation.",
  },
  {
    key: "finalize",
    title: "Finalize Draft",
    description: "Edit proposal language and commercial framing.",
  },
  {
    key: "deliver",
    title: "Deliver Proposal",
    description: "Download Word/PDF or open an email draft.",
  },
] as const;

function getReadinessModel(analysis: ProposalAnalysis) {
  const openQuestions = analysis.proposalPackage.openQuestions.length;
  const risks = analysis.proposalPackage.risks.length;
  const complexity = analysis.summary.scopeComplexity;

  let score = 86;
  score -= openQuestions * 4;
  score -= risks * 2;
  score -= complexity === "High" ? 12 : complexity === "Medium-High" ? 8 : 0;
  score = Math.max(42, Math.min(92, score));

  const label =
    score >= 78 ? "Ready for Proposal" : score >= 62 ? "Needs Clarification" : "High Review Risk";
  const reasons = [
    `${openQuestions} open clarification items still affect commercial confidence.`,
    `${risks} delivery risks need validation before final issue.`,
    `Current scope complexity is rated ${complexity.toLowerCase()}.`,
  ];

  return {
    score,
    label,
    reasons,
    internalAction:
      score >= 78
        ? "Move into final pricing and proposal formatting review."
        : "Run a focused internal scoping review before final commercial sign-off.",
    clientAction:
      "Resolve deployment, security, timeline, and integration assumptions with the client before submission.",
  };
}

function buildDocxProposalDocument(analysis: ProposalAnalysis) {
  return new DocxDocument({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: analysis.proposalDocument.title,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.LEFT,
          }),
          new Paragraph({
            text: analysis.proposalDocument.subtitle,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Prepared by: `, bold: true }),
              new TextRun(analysis.proposalDocument.preparedBy),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Prepared for: `, bold: true }),
              new TextRun(analysis.proposalDocument.preparedFor),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Target timeline: `, bold: true }),
              new TextRun(analysis.proposalDocument.targetTimeline),
            ],
          }),
          new Paragraph({ text: "" }),
          new Paragraph({
            text: "Commercial Summary",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({ text: analysis.proposalDocument.pricingBasis }),
          new Paragraph({ text: analysis.proposalDocument.commercialSummary }),
          new Paragraph({
            children: [
              new TextRun({ text: "Estimated Total: ", bold: true }),
              new TextRun(
                `${analysis.proposalDocument.currency} ${analysis.proposalDocument.estimatedTotalCost}`
              ),
            ],
          }),
          new Paragraph({
            text: "Effort and Pricing",
            heading: HeadingLevel.HEADING_1,
          }),
          new DocxTable({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new DocxTableRow({
                children: ["Role", "Rate", "Estimated Hours", "Estimated Cost"].map(
                  (text) =>
                    new DocxTableCell({
                      children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
                    })
                ),
              }),
              ...analysis.proposalDocument.estimatedEffort.map(
                (item) =>
                  new DocxTableRow({
                    children: [
                      item.role,
                      `${analysis.proposalDocument.currency} ${item.hourlyRate}/hr`,
                      `${item.estimatedHours} hrs`,
                      `${analysis.proposalDocument.currency} ${item.estimatedCost}`,
                    ].map(
                      (text) =>
                        new DocxTableCell({
                          children: [new Paragraph(String(text))],
                        })
                    ),
                  })
              ),
            ],
          }),
          new Paragraph({ text: "" }),
          ...analysis.proposalDocument.sections.flatMap((section) => [
            new Paragraph({
              text: section.heading,
              heading: HeadingLevel.HEADING_1,
            }),
            ...section.body.map((paragraph) => new Paragraph({ text: paragraph })),
          ]),
        ],
      },
    ],
  });
}

export function ProposalEngineeringAppShell() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState(demoFileName);
  const [clientNotes, setClientNotes] = useState(demoAnalysis.clientNotes);
  const [providerCompany, setProviderCompany] = useState(
    defaultProposalSettings.providerCompany
  );
  const [clientCompany, setClientCompany] = useState(
    defaultProposalSettings.clientCompany
  );
  const [targetTimeline, setTargetTimeline] = useState(
    defaultProposalSettings.targetTimeline
  );
  const [currency, setCurrency] = useState(defaultProposalSettings.currency);
  const [rateCard, setRateCard] = useState<RateCardItem[]>(
    defaultProposalSettings.rateCard
  );
  const [analysis, setAnalysis] = useState<ProposalAnalysis | null>(demoAnalysis);
  const [draftAnalysis, setDraftAnalysis] = useState<ProposalAnalysis | null>(
    JSON.parse(JSON.stringify(demoAnalysis)) as ProposalAnalysis
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [proposalRecipientEmail, setProposalRecipientEmail] = useState("");
  const [uiStatus, setUiStatus] = useState<string | null>(null);
  const [recentRuns, setRecentRuns] = useState<RecentRun[]>([]);
  const [agentActivity, setAgentActivity] = useState<string[]>([
    "Agent ready to inspect a scope document.",
  ]);
  const [regeneratingSectionIndex, setRegeneratingSectionIndex] = useState<
    number | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const workflowStatus: WorkflowStatus = isAnalyzing
    ? "analyzing"
    : draftAnalysis
      ? "finalized"
      : analysis
        ? "analyzed"
        : "ready";

  const showUiStatus = (message: string) => {
    setUiStatus(message);
    window.setTimeout(() => {
      setUiStatus((current) => (current === message ? null : current));
    }, 2800);
  };

  const logActivity = (message: string) => {
    const stamped = `${new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })} - ${message}`;

    setAgentActivity((current) => [stamped, ...current].slice(0, 8));
  };

  const registerRun = (analysisItem: ProposalAnalysis) => {
    const readiness = getReadinessModel(analysisItem);
    setRecentRuns((current) => [
      {
        id: crypto.randomUUID(),
        fileName: analysisItem.fileName,
        generatedAt: new Date().toISOString(),
        documentType: analysisItem.summary.documentType,
        readinessLabel: readiness.label,
      },
      ...current,
    ].slice(0, 6));
  };

  const handleLoadDemo = () => {
    setSelectedFile(null);
    setSelectedFileName(demoFileName);
    setClientNotes(demoAnalysis.clientNotes);
    setProviderCompany(defaultProposalSettings.providerCompany);
    setClientCompany(defaultProposalSettings.clientCompany);
    setTargetTimeline(defaultProposalSettings.targetTimeline);
    setCurrency(defaultProposalSettings.currency);
    setRateCard(defaultProposalSettings.rateCard);
    setErrorMessage(null);
    setAnalysis(demoAnalysis);
    setDraftAnalysis(JSON.parse(JSON.stringify(demoAnalysis)) as ProposalAnalysis);
    showUiStatus("Portfolio demo loaded.");
    logActivity("Loaded the embedded portfolio demo dataset.");
    registerRun(demoAnalysis);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setSelectedFileName(file.name);
    setErrorMessage(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    startTransition(() => setAnalysis(null));
    logActivity("Started scope analysis workflow.");

    const progressTimer = window.setInterval(() => {
      setLoadingIndex((current) =>
        current < loadingMessages.length - 1 ? current + 1 : current
      );
    }, 1000);

    try {
      const formData = new FormData();

      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      formData.append("fileName", selectedFileName || demoFileName);
      formData.append("clientNotes", clientNotes);
      formData.append("providerCompany", providerCompany);
      formData.append("clientCompany", clientCompany);
      formData.append("targetTimeline", targetTimeline);
      formData.append("currency", currency);
      formData.append("rateCard", JSON.stringify(rateCard));

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as
        | AnalysisApiResponse
        | { error?: string };

      if (!response.ok || !("data" in payload)) {
        const apiError =
          "error" in payload && typeof payload.error === "string"
            ? payload.error
            : null;

        throw new Error(
          apiError ||
            "Analysis failed. Check your OpenAI configuration and try again."
        );
      }

      setAnalysis(payload.data);
      setDraftAnalysis(
        JSON.parse(JSON.stringify(payload.data)) as ProposalAnalysis
      );
      showUiStatus("Analysis complete. Proposal draft is ready for review.");
      logActivity("Completed AI extraction and drafted the proposal package.");
      registerRun(payload.data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Analysis failed. Please try again.";

      setErrorMessage(message);
      const fallbackAnalysis = {
        ...demoAnalysis,
        fileName: selectedFileName || demoFileName,
        clientNotes:
          clientNotes.trim() ||
          "No additional client notes provided for this analysis run.",
        settings: {
          providerCompany,
          clientCompany,
          targetTimeline,
          currency,
          rateCard,
        },
        proposalDocument: {
          ...demoAnalysis.proposalDocument,
          preparedBy: providerCompany,
          preparedFor: clientCompany,
          proposalDate: new Date().toISOString().slice(0, 10),
          validityPeriod: "30 calendar days from issue date",
          targetTimeline,
          currency,
          rateCard,
          estimatedEffort: rateCard.map((item) => ({
            role: item.role,
            hourlyRate: item.hourlyRate,
            estimatedHours:
              demoAnalysis.proposalDocument.estimatedEffort.find(
                (estimate) => estimate.role === item.role
              )?.estimatedHours ?? 0,
            estimatedCost:
              item.hourlyRate *
              (demoAnalysis.proposalDocument.estimatedEffort.find(
                (estimate) => estimate.role === item.role
              )?.estimatedHours ?? 0),
          })),
          estimatedTotalCost: rateCard.reduce((total, item) => {
            const estimatedHours =
              demoAnalysis.proposalDocument.estimatedEffort.find(
                (estimate) => estimate.role === item.role
              )?.estimatedHours ?? 0;

            return total + item.hourlyRate * estimatedHours;
          }, 0),
        },
      };

      setAnalysis(fallbackAnalysis);
      setDraftAnalysis(
        JSON.parse(JSON.stringify(fallbackAnalysis)) as ProposalAnalysis
      );
      logActivity("Fell back to demo analysis after a live request error.");
      registerRun(fallbackAnalysis);
    } finally {
      window.clearInterval(progressTimer);
      setLoadingIndex(0);
      setIsAnalyzing(false);
    }
  };

  const handleExport = (format: ExportFormat) => {
    const payload = draftAnalysis ?? analysis ?? {
      ...demoAnalysis,
      fileName: selectedFileName || demoFileName,
      clientNotes,
    };

    const content =
      format === "json"
        ? JSON.stringify(
            {
              ...mockJsonResponse,
              sourceDocument: payload.fileName,
              data: payload,
            },
            null,
            2
          )
        : buildMarkdownExport(payload);

    const blob = new Blob([content], {
      type: format === "json" ? "application/json" : "text/markdown",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      format === "json"
        ? "proposal-engineering-analysis.json"
        : "proposal-engineering-analysis.md";
    link.click();
    URL.revokeObjectURL(url);
    showUiStatus(
      format === "json"
        ? "JSON export downloaded."
        : "Markdown brief downloaded."
    );
    logActivity(
      format === "json"
        ? "Downloaded structured JSON output."
        : "Downloaded Markdown proposal brief."
    );
  };

  const handleProposalWordDownload = async () => {
    const payload = draftAnalysis ?? analysis;
    if (!payload) return;

    const blob = await Packer.toBlob(buildDocxProposalDocument(payload));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "proposal-draft.docx";
    link.click();
    URL.revokeObjectURL(url);
    showUiStatus("DOCX proposal downloaded.");
    logActivity("Generated and downloaded a DOCX proposal draft.");
  };

  const handleProposalPdfDownload = () => {
    const payload = draftAnalysis ?? analysis;
    if (!payload) return;

    const previewWindow = window.open("", "_blank", "noopener,noreferrer");
    if (!previewWindow) return;

    previewWindow.document.open();
    previewWindow.document.write(buildProposalHtmlDocument(payload));
    previewWindow.document.close();
    previewWindow.focus();
    window.setTimeout(() => {
      previewWindow.print();
    }, 400);
    showUiStatus("PDF print preview opened.");
    logActivity("Opened print-ready PDF preview for the proposal.");
  };

  const handleProposalEmailDraft = () => {
    const payload = draftAnalysis ?? analysis;
    if (!payload) return;

    const subject = encodeURIComponent(payload.proposalDocument.title);
    const body = encodeURIComponent(buildProposalEmail(payload));
    const recipient = encodeURIComponent(proposalRecipientEmail.trim());
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    showUiStatus("Email draft opened in your local mail client.");
    logActivity("Opened proposal handoff draft in the local email client.");
  };

  const handleRegenerateSection = async (sectionIndex: number) => {
    const payload = draftAnalysis ?? analysis;
    if (!payload) return;

    const section = payload.proposalDocument.sections[sectionIndex];
    if (!section) return;

    setRegeneratingSectionIndex(sectionIndex);
    logActivity(`Regenerating proposal section: ${section.heading}.`);

    try {
      const response = await fetch("/api/regenerate-section", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionHeading: section.heading,
          currentBody: section.body,
          proposalTitle: payload.proposalDocument.title,
          executiveSummary: payload.proposalPackage.executiveSummary,
          openQuestions: payload.proposalPackage.openQuestions,
          risks: payload.proposalPackage.risks,
          clientNotes: payload.clientNotes,
        }),
      });

      const result = (await response.json()) as
        | { status: string; data: { body: string[] } }
        | { error?: string };

      if (!response.ok || !("data" in result)) {
        throw new Error(
          "error" in result && result.error
            ? result.error
            : "Section regeneration failed."
        );
      }

      const nextSections = payload.proposalDocument.sections.map((item, index) =>
        index === sectionIndex ? { ...item, body: result.data.body } : item
      );
      updateProposalDocumentField("sections", nextSections);
      showUiStatus(`Section regenerated: ${section.heading}.`);
      logActivity(`Completed regeneration for ${section.heading}.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Section regeneration failed.";
      setErrorMessage(message);
    } finally {
      setRegeneratingSectionIndex(null);
    }
  };

  const updateProposalDocumentField = <
    K extends keyof ProposalAnalysis["proposalDocument"],
  >(
    field: K,
    value: ProposalAnalysis["proposalDocument"][K]
  ) => {
    setDraftAnalysis((current) =>
      current
        ? {
            ...current,
            proposalDocument: {
              ...current.proposalDocument,
              [field]: value,
            },
          }
        : current
    );
  };

  const workingAnalysis = draftAnalysis ?? analysis;
  const readiness = workingAnalysis ? getReadinessModel(workingAnalysis) : null;

  return (
    <main className="relative py-10 md:py-14">
      <div className="container-shell space-y-8">
        <section className="panel-surface subtle-grid relative overflow-hidden p-6 md:p-10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-chart-2 to-chart-3" />
          <div className="space-y-8">
            <div className="space-y-5">
              <div className="space-y-4">
                <Badge className="rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">
                  Proposal Operations Assistant
                </Badge>
                <div className="space-y-3">
                  <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
                    Proposal Engineering Agent
                  </h1>
                  <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
                    Upload a scope document. Add notes if needed. Click
                    analyze. Get a proposal-ready structure back.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button className="rounded-2xl" onClick={handleLoadDemo}>
                  Load Portfolio Demo
                </Button>
                <Button
                  variant="outline"
                  className="rounded-2xl"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Select Local File
                </Button>
              </div>

              <div className="grid gap-3 lg:grid-cols-4">
                {workflowSteps.map((step, index) => (
                  <WorkflowPill
                    key={step.key}
                    number={String(index + 1)}
                    title={step.title}
                    description={step.description}
                    isActive={
                      (workflowStatus === "ready" && index === 0) ||
                      (workflowStatus === "analyzing" && index <= 1) ||
                      (workflowStatus === "analyzed" && index <= 2) ||
                      (workflowStatus === "finalized" && index <= 3)
                    }
                  />
                ))}
              </div>
            </div>

            <Card className="border-white/80 bg-white/98 shadow-none">
              <CardHeader className="space-y-2">
                <CardTitle className="text-2xl">Import and analyze</CardTitle>
                <CardDescription>
                  Supported files: PDF and DOCX. If no local file is selected,
                  the app uses the embedded demo dataset.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="rounded-[28px] border border-dashed border-primary/20 bg-gradient-to-br from-primary/5 via-white to-secondary/40 p-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                        <Upload className="size-5" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-semibold text-foreground">
                          Upload scope document
                        </p>
                        <p className="text-sm leading-6 text-muted-foreground">
                          Choose the RFQ, SoW, or technical specification you want
                          analyzed.
                        </p>
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={handleFileChange}
                    />

                    <div className="rounded-[24px] border border-white/90 bg-white/90 p-5">
                      <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                        Current file
                      </p>
                      <p className="mt-3 text-lg font-semibold text-foreground">
                        {selectedFileName}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {selectedFile
                          ? "Real upload selected."
                          : "Using the built-in demo file."}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-2xl"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Select File
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="rounded-2xl"
                        onClick={handleLoadDemo}
                      >
                        Use Demo Dataset
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="client-notes"
                    className="text-sm font-medium text-foreground"
                  >
                    Optional notes
                  </label>
                  <Textarea
                    id="client-notes"
                    value={clientNotes}
                    onChange={(event) => setClientNotes(event.target.value)}
                    placeholder="Add context only if needed."
                    className="min-h-32 resize-none rounded-2xl border-border bg-background/80"
                  />
                </div>

                <div className="space-y-4 rounded-[24px] border border-border/80 bg-accent/40 p-5">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      Proposal setup
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Set the proposal parties, timeline, and hourly rates.
                    </p>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Your company
                      </label>
                      <Input
                        value={providerCompany}
                        onChange={(event) =>
                          setProviderCompany(event.target.value)
                        }
                        className="rounded-2xl bg-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Client company
                      </label>
                      <Input
                        value={clientCompany}
                        onChange={(event) => setClientCompany(event.target.value)}
                        className="rounded-2xl bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-[1fr_160px]">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Target timeline
                      </label>
                      <Input
                        value={targetTimeline}
                        onChange={(event) =>
                          setTargetTimeline(event.target.value)
                        }
                        className="rounded-2xl bg-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Currency
                      </label>
                      <Input
                        value={currency}
                        onChange={(event) => setCurrency(event.target.value)}
                        className="rounded-2xl bg-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-medium text-foreground">
                      Hourly rates
                    </label>
                    <div className="grid gap-3 md:grid-cols-2">
                      {rateCard.map((item, index) => (
                        <div
                          key={item.role}
                          className="grid grid-cols-[1fr_120px] gap-3 rounded-[20px] border border-border/70 bg-white/90 p-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-foreground">
                              {item.role}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {currency} per hour
                            </p>
                          </div>
                          <Input
                            type="number"
                            value={item.hourlyRate}
                            onChange={(event) => {
                              const next = [...rateCard];
                              next[index] = {
                                ...next[index],
                                hourlyRate: Number(event.target.value) || 0,
                              };
                              setRateCard(next);
                            }}
                            className="rounded-2xl bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-border/80 bg-white p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        Ready to analyze
                      </p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        The backend runs a two-phase analysis pipeline and returns
                        structured JSON.
                      </p>
                    </div>
                    <Button
                      size="lg"
                      className="min-w-64 rounded-2xl"
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                    >
                      {isAnalyzing ? (
                        <>
                          <LoaderCircle className="size-4 animate-spin" />
                          Starting analysis
                        </>
                      ) : (
                        <>
                          <FileStack className="size-4" />
                          Start Analysis
                        </>
                      )}
                    </Button>
                  </div>

                  {isAnalyzing ? (
                    <div className="mt-5 space-y-3 rounded-2xl border border-border/80 bg-muted/50 p-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">
                          {loadingMessages[loadingIndex]}
                        </span>
                        <span className="text-muted-foreground">
                          {Math.round((loadingIndex + 1) * progressStep)}%
                        </span>
                      </div>
                      <Progress value={(loadingIndex + 1) * progressStep} />
                    </div>
                  ) : null}

                  {errorMessage ? (
                    <div className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                      {errorMessage}
                    </div>
                  ) : null}

                  {uiStatus ? (
                    <div className="mt-5 flex items-center gap-3 rounded-2xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm text-foreground">
                      <div className="rounded-full bg-primary/10 p-1.5 text-primary">
                        <CheckCircle2 className="size-4" />
                      </div>
                      <span>{uiStatus}</span>
                    </div>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="panel-surface p-6 md:p-8">
          <SectionHeading
            eyebrow="Analysis Summary"
            title="Structured intake signals for proposal review"
            description="A compact summary of the uploaded scope so technical and commercial teams can align quickly."
          />
          {analysis ? (
            <AnalysisSummaryCards summary={analysis.summary} />
          ) : (
            <EmptyState message="Run an analysis to populate the summary cards." />
          )}
        </section>

        <section className="panel-surface p-6 md:p-8">
          <SectionHeading
            eyebrow="Agent Guidance"
            title="Readiness, clarifications, and activity"
            description="The agent not only extracts scope data, but also signals proposal readiness, outstanding client clarifications, and what it processed most recently."
          />
          {workingAnalysis && readiness ? (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-[24px] border border-primary/15 bg-primary/[0.06] p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                        <ShieldCheck className="size-4" />
                      </div>
                      <div>
                        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                          Readiness Score
                        </p>
                        <p className="mt-1 text-3xl font-semibold text-foreground">
                          {readiness.score}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[24px] border border-border/80 bg-white p-5 md:col-span-2">
                    <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                      Readiness Status
                    </p>
                    <p className="mt-2 text-xl font-semibold text-foreground">
                      {readiness.label}
                    </p>
                    <div className="mt-3 space-y-2">
                      {readiness.reasons.map((reason) => (
                        <p key={reason} className="text-sm leading-6 text-muted-foreground">
                          {reason}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-[24px] border border-border/80 bg-white p-5">
                    <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                      Recommended Internal Action
                    </p>
                    <p className="mt-3 text-sm leading-7 text-foreground/82">
                      {readiness.internalAction}
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-border/80 bg-white p-5">
                    <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                      Recommended Client Follow-Up
                    </p>
                    <p className="mt-3 text-sm leading-7 text-foreground/82">
                      {readiness.clientAction}
                    </p>
                  </div>
                </div>

                <div className="rounded-[24px] border border-border/80 bg-white p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                      <Sparkles className="size-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                        Agent-Recommended Client Clarifications
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Focus these questions before final commercial submission.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {workingAnalysis.proposalPackage.openQuestions.map((item) => (
                      <div
                        key={item}
                        className="rounded-[18px] border border-border/70 bg-accent/40 px-4 py-3 text-sm leading-6 text-foreground/82"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-[24px] border border-border/80 bg-white p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                      <History className="size-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                        Agent Activity
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Lightweight processing log for the current workflow.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {agentActivity.map((item) => (
                      <div
                        key={item}
                        className="rounded-[18px] border border-border/70 bg-accent/35 px-4 py-3 text-sm leading-6 text-foreground/82"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[24px] border border-border/80 bg-white p-5">
                  <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                    Recent Runs
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Recent analysis sessions processed in this browser session.
                  </p>
                  <div className="mt-4 space-y-3">
                    {recentRuns.length ? (
                      recentRuns.map((run) => (
                        <div
                          key={run.id}
                          className="rounded-[18px] border border-border/70 bg-accent/35 px-4 py-3"
                        >
                          <p className="text-sm font-semibold text-foreground">
                            {run.fileName}
                          </p>
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            {run.documentType}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                            <span>{new Date(run.generatedAt).toLocaleString()}</span>
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs text-foreground ring-1 ring-border">
                              {run.readinessLabel}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No recent runs yet. Start with the demo dataset or a local scope file.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState message="Agent guidance becomes available after analysis." />
          )}
        </section>

        <section className="panel-surface p-6 md:p-8">
          <SectionHeading
            eyebrow="Structured Requirements"
            title="Requirement extraction table"
            description="Each requirement is normalized into proposal-relevant fields for scoping, estimation, and review."
          />
          {analysis ? (
            <RequirementsTable requirements={analysis.requirements} />
          ) : (
            <EmptyState message="Requirements will appear here after analysis." />
          )}
        </section>

        <section className="panel-surface p-6 md:p-8">
          <SectionHeading
            eyebrow="Proposal Package"
            title="Proposal-ready structured output"
            description="The package is now presented as pill tabs with the active value rendered clearly underneath."
          />
          {analysis ? (
            <ProposalPackageTabs proposalPackage={analysis.proposalPackage} />
          ) : (
            <EmptyState message="Analyze a document to build the proposal package." />
          )}
        </section>

        <section className="panel-surface p-6 md:p-8">
          <SectionHeading
            eyebrow="Proposal Draft"
            title="Document preview"
            description="After the analysis is complete, the agent drafts a proposal document preview from the structured scope."
          />
          {workingAnalysis ? (
            <ProposalDocumentPreview
              proposalDocument={workingAnalysis.proposalDocument}
            />
          ) : (
            <EmptyState message="Analyze a document to generate the proposal draft preview." />
          )}
        </section>

        <section className="panel-surface p-6 md:p-8">
          <SectionHeading
            eyebrow="Proposal Finalization"
            title="Edit, finalize, and deliver"
            description="Make direct edits to the proposal, then download it as Word or PDF, or open it in your email client for sending."
          />
          {workingAnalysis ? (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.9fr)]">
              <Card className="border-white/80 bg-white/98 shadow-none">
                <CardHeader>
                  <CardTitle className="text-xl">Inline proposal editor</CardTitle>
                  <CardDescription>
                    Any edits here are reflected immediately in the preview and export actions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Proposal title
                      </label>
                      <Input
                        value={workingAnalysis.proposalDocument.title}
                        onChange={(event) =>
                          updateProposalDocumentField("title", event.target.value)
                        }
                        className="rounded-2xl bg-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Proposal subtitle
                      </label>
                      <Input
                        value={workingAnalysis.proposalDocument.subtitle}
                        onChange={(event) =>
                          updateProposalDocumentField("subtitle", event.target.value)
                        }
                        className="rounded-2xl bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Pricing basis
                    </label>
                    <Textarea
                      value={workingAnalysis.proposalDocument.pricingBasis}
                      onChange={(event) =>
                        updateProposalDocumentField(
                          "pricingBasis",
                          event.target.value
                        )
                      }
                      className="min-h-24 resize-none rounded-2xl bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Commercial summary
                    </label>
                    <Textarea
                      value={workingAnalysis.proposalDocument.commercialSummary}
                      onChange={(event) =>
                        updateProposalDocumentField(
                          "commercialSummary",
                          event.target.value
                        )
                      }
                      className="min-h-32 resize-none rounded-2xl bg-white"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-medium text-foreground">
                      Narrative sections
                    </label>
                    <div className="space-y-4">
                      {workingAnalysis.proposalDocument.sections.map(
                        (section, index) => (
                          <div
                            key={section.heading}
                            className="rounded-[22px] border border-border/75 bg-accent/35 p-4"
                          >
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <p className="text-sm font-semibold text-foreground">
                                {section.heading}
                              </p>
                              <Button
                                type="button"
                                variant="outline"
                                className="rounded-2xl"
                                onClick={() => handleRegenerateSection(index)}
                                disabled={regeneratingSectionIndex === index}
                              >
                                {regeneratingSectionIndex === index ? (
                                  <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Regenerating
                                  </>
                                ) : (
                                  <>
                                    <RefreshCw className="size-4" />
                                    Regenerate
                                  </>
                                )}
                              </Button>
                            </div>
                            <Textarea
                              value={section.body.join("\n\n")}
                              onChange={(event) => {
                                const nextSections = workingAnalysis.proposalDocument.sections.map(
                                  (item, sectionIndex) =>
                                    sectionIndex === index
                                      ? {
                                          ...item,
                                          body: event.target.value
                                            .split("\n\n")
                                            .map((paragraph) => paragraph.trim())
                                            .filter(Boolean),
                                        }
                                      : item
                                );

                                updateProposalDocumentField("sections", nextSections);
                              }}
                              className="min-h-36 resize-y rounded-2xl bg-white"
                            />
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-white/80 bg-white/98 shadow-none">
                <CardHeader>
                  <CardTitle className="text-xl">Delivery options</CardTitle>
                  <CardDescription>
                    Download the finalized proposal or hand it off through your local email client.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-3">
                    <Button
                      className="w-full rounded-2xl"
                      onClick={handleProposalWordDownload}
                    >
                      <FileDown className="size-4" />
                      Download Word Draft
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full rounded-2xl"
                      onClick={handleProposalPdfDownload}
                    >
                      <FileOutput className="size-4" />
                      Download PDF
                    </Button>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <label className="text-sm font-medium text-foreground">
                      Recipient email
                    </label>
                    <Input
                      type="email"
                      value={proposalRecipientEmail}
                      onChange={(event) =>
                        setProposalRecipientEmail(event.target.value)
                      }
                      placeholder="client@example.com"
                      className="rounded-2xl bg-white"
                    />
                    <Button
                      variant="outline"
                      className="w-full rounded-2xl"
                      onClick={handleProposalEmailDraft}
                    >
                      <Mail className="size-4" />
                      Open Email Draft
                    </Button>
                    <p className="text-xs leading-6 text-muted-foreground">
                      This opens your default mail client with the finalized proposal summary prefilled. Attachments are not automatic in-browser, so this is the cleanest working MVP flow.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <EmptyState message="Analyze a document first to edit and deliver the proposal." />
          )}
        </section>

        <section className="panel-surface p-6 md:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
                Export Actions
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Take the structured output downstream
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
                Export the current live analysis as JSON or Markdown for
                downstream proposal workflows, reviews, or system integration.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                className="rounded-2xl"
                onClick={() => handleExport("json")}
              >
                <FileJson className="size-4" />
                Export JSON
              </Button>
              <Button
                className="rounded-2xl"
                onClick={() => handleExport("markdown")}
              >
                <FileText className="size-4" />
                Export Markdown
              </Button>
            </div>
          </div>
          <Separator className="my-6" />
          <div className="grid gap-4 md:grid-cols-3">
            <ExportCard
              title="JSON Output"
              description="API-ready structure for future proposal operations, automation, and system integration."
              icon={<FileJson className="size-4" />}
            />
            <ExportCard
              title="Markdown Brief"
              description="Readable handoff for internal scoping reviews and early proposal drafting."
              icon={<Download className="size-4" />}
            />
            <ExportCard
              title="Proposal Delivery"
              description="Use the finalization studio above to edit the draft, download Word or PDF, or open an email handoff."
              icon={<FilePenLine className="size-4" />}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function WorkflowPill({
  number,
  title,
  description,
  isActive,
}: {
  number: string;
  title: string;
  description: string;
  isActive: boolean;
}) {
  return (
    <div
      className={`rounded-[24px] border px-4 py-4 shadow-[0_8px_24px_rgba(18,32,23,0.04)] transition-colors ${
        isActive
          ? "border-primary/20 bg-primary/[0.06]"
          : "border-border bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-primary ring-1 ring-primary/10">
          Step {number}
        </span>
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            isActive ? "bg-primary" : "bg-border"
          }`}
        />
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 space-y-2">
      <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-[24px] border border-dashed border-border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

function ExportCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-border/80 bg-accent/60 p-5">
      <div className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}
