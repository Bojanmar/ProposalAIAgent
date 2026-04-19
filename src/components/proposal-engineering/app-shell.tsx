"use client";

import {
  type ChangeEvent,
  type ReactNode,
  startTransition,
  useRef,
  useState,
} from "react";
import {
  Download,
  FileJson,
  FileStack,
  FileText,
  LoaderCircle,
  Upload,
  FilePenLine,
} from "lucide-react";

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

const loadingMessages = [
  "Uploading document",
  "Phase 1: extracting proposal signals",
  "Phase 2: refining and normalizing output",
  "Phase 3: drafting proposal document",
];

const progressStep = 100 / loadingMessages.length;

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
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Analysis failed. Please try again.";

      setErrorMessage(message);
      setAnalysis({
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
      });
    } finally {
      window.clearInterval(progressTimer);
      setLoadingIndex(0);
      setIsAnalyzing(false);
    }
  };

  const handleExport = (format: ExportFormat) => {
    const payload = analysis ?? {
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
  };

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

              <div className="grid gap-3 md:grid-cols-3">
                <StepPill number="1" label="Upload PDF or DOCX" />
                <StepPill number="2" label="Add optional notes" />
                <StepPill number="3" label="Start analysis" />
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
                        onClick={() => {
                          setSelectedFile(null);
                          setSelectedFileName(demoFileName);
                          setErrorMessage(null);
                        }}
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
          {analysis ? (
            <ProposalDocumentPreview
              proposalDocument={analysis.proposalDocument}
            />
          ) : (
            <EmptyState message="Analyze a document to generate the proposal draft preview." />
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
              title="Future Ready"
              description="Designed to connect with live parsing, LLM extraction, and proposal template generation later."
              icon={<FilePenLine className="size-4" />}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function StepPill({ number, label }: { number: string; label: string }) {
  return (
    <div className="rounded-full border border-border bg-white px-4 py-3 text-sm text-foreground shadow-[0_8px_24px_rgba(18,32,23,0.04)]">
      <span className="mr-3 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
        {number}
      </span>
      {label}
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
