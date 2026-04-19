"use client";

import type { ReactNode } from "react";
import {
  CalendarDays,
  CheckCircle2,
  FileSignature,
  FileText,
  Landmark,
  RefreshCw,
  TimerReset,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProposalDocument } from "@/lib/proposal-analysis";

type ProposalDocumentPreviewProps = {
  proposalDocument: ProposalDocument;
};

function formatCurrency(currency: string, value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function MetaItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[22px] border border-border/70 bg-white/92 p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="rounded-xl bg-primary/10 p-2 text-primary">{icon}</span>
        <p className="text-[11px] font-medium tracking-[0.18em] uppercase">
          {label}
        </p>
      </div>
      <p className="mt-3 text-sm font-semibold leading-6 text-foreground">
        {value}
      </p>
    </div>
  );
}

function SectionIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        {eyebrow}
      </p>
      <h5 className="text-xl font-semibold text-foreground">{title}</h5>
      <p className="text-sm leading-7 text-muted-foreground">{description}</p>
    </div>
  );
}

export function ProposalDocumentPreview({
  proposalDocument,
}: ProposalDocumentPreviewProps) {
  return (
    <Card className="overflow-hidden border-white/80 bg-white/96">
      <CardContent className="space-y-6 p-6 md:p-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                <FileText className="size-4" />
              </div>
              <Badge
                variant="secondary"
                className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground"
              >
                Proposal preview
              </Badge>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                {proposalDocument.title}
              </h3>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
                {proposalDocument.subtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[30px] border border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,249,246,0.96))] p-4 md:p-6">
          <div className="mx-auto max-w-5xl rounded-[26px] border border-black/5 bg-white shadow-[0_18px_60px_rgba(16,24,40,0.08)]">
            <div className="border-b border-border/70 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(31,41,55,0.94))] px-6 py-8 text-white md:px-8 md:py-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-3xl space-y-4">
                  <Badge className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-white hover:bg-white/10">
                    Draft proposal document
                  </Badge>
                  <div className="space-y-3">
                    <h4 className="text-3xl font-semibold tracking-tight md:text-4xl">
                      {proposalDocument.title}
                    </h4>
                    <p className="max-w-2xl text-sm leading-7 text-white/78 md:text-base">
                      {proposalDocument.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 text-sm text-white/84">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-white/60">
                      Prepared by
                    </p>
                    <p className="mt-1 font-semibold text-white">
                      {proposalDocument.preparedBy}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-white/60">
                      Prepared for
                    </p>
                    <p className="mt-1 font-semibold text-white">
                      {proposalDocument.preparedFor}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8 px-6 py-6 md:px-8 md:py-8">
              <section className="grid gap-4 md:grid-cols-3">
                <MetaItem
                  label="Issue Date"
                  value={proposalDocument.proposalDate}
                  icon={<CalendarDays className="size-4" />}
                />
                <MetaItem
                  label="Proposal Validity"
                  value={proposalDocument.validityPeriod}
                  icon={<TimerReset className="size-4" />}
                />
                <MetaItem
                  label="Target Timeline"
                  value={proposalDocument.targetTimeline}
                  icon={<Landmark className="size-4" />}
                />
              </section>

              <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
                <div className="rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(250,251,250,0.96),rgba(243,248,245,0.96))] p-5 md:p-6">
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                      Commercial Approach
                    </p>
                    <h5 className="text-xl font-semibold text-foreground">
                      {proposalDocument.pricingBasis}
                    </h5>
                    <p className="text-sm leading-7 text-foreground/80">
                      {proposalDocument.commercialSummary}
                    </p>
                  </div>
                </div>

                <div className="rounded-[24px] border border-primary/15 bg-primary/[0.045] p-5 md:p-6">
                  <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                    Estimated Total
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
                    {formatCurrency(
                      proposalDocument.currency,
                      proposalDocument.estimatedTotalCost
                    )}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Budgetary estimate based on the current role mix and scope
                    assumptions.
                  </p>
                </div>
              </section>

              <section className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                    Commercial Schedule
                  </p>
                  <h5 className="text-xl font-semibold text-foreground">
                    Effort and pricing by role
                  </h5>
                </div>

                <div className="overflow-hidden rounded-[24px] border border-border/70">
                  <Table className="bg-white">
                    <TableHeader className="bg-accent/70">
                      <TableRow className="hover:bg-accent/70">
                        <TableHead className="px-4 py-3">Role</TableHead>
                        <TableHead className="px-4 py-3">Rate</TableHead>
                        <TableHead className="px-4 py-3">Estimated Hours</TableHead>
                        <TableHead className="px-4 py-3 text-right">
                          Estimated Cost
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {proposalDocument.estimatedEffort.map((item) => (
                        <TableRow key={item.role}>
                          <TableCell className="px-4 py-4 font-medium whitespace-normal">
                            {item.role}
                          </TableCell>
                          <TableCell className="px-4 py-4 whitespace-normal text-muted-foreground">
                            {formatCurrency(proposalDocument.currency, item.hourlyRate)}
                            /hr
                          </TableCell>
                          <TableCell className="px-4 py-4 whitespace-normal text-muted-foreground">
                            {item.estimatedHours} hrs
                          </TableCell>
                          <TableCell className="px-4 py-4 text-right font-semibold whitespace-normal">
                            {formatCurrency(
                              proposalDocument.currency,
                              item.estimatedCost
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-accent/40 hover:bg-accent/40">
                        <TableCell className="px-4 py-4 font-semibold">
                          Total
                        </TableCell>
                        <TableCell className="px-4 py-4" />
                        <TableCell className="px-4 py-4 font-medium text-muted-foreground">
                          {proposalDocument.estimatedEffort.reduce(
                            (total, item) => total + item.estimatedHours,
                            0
                          )}{" "}
                          hrs
                        </TableCell>
                        <TableCell className="px-4 py-4 text-right text-base font-semibold">
                          {formatCurrency(
                            proposalDocument.currency,
                            proposalDocument.estimatedTotalCost
                          )}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </section>

              <section className="space-y-4">
                <SectionIntro
                  eyebrow="Commercial Notes"
                  title="Boundary conditions and pricing assumptions"
                  description="Important commercial qualifiers that frame the budgetary estimate and define proposal assumptions."
                />
                <div className="grid gap-3">
                  {proposalDocument.commercialNotes.map((note) => (
                    <div
                      key={note}
                      className="rounded-[20px] border border-border/70 bg-white/92 p-4"
                    >
                      <p className="text-sm leading-7 text-foreground/82">{note}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <div className="space-y-4 rounded-[24px] border border-border/70 bg-white/95 p-5 md:p-6">
                  <SectionIntro
                    eyebrow="Payment Schedule"
                    title="Suggested commercial milestones"
                    description="A simple staged billing model for a professional services engagement."
                  />
                  <div className="space-y-3">
                    {proposalDocument.paymentSchedule.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-[18px] border border-border/65 bg-accent/35 p-4"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-foreground">
                              {item.label}
                            </p>
                            <p className="text-sm leading-6 text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                          <Badge className="rounded-full bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
                            {item.percentage}%
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 rounded-[24px] border border-border/70 bg-[linear-gradient(180deg,rgba(248,250,249,0.96),rgba(242,247,244,0.96))] p-5 md:p-6">
                  <SectionIntro
                    eyebrow="Change Control"
                    title="How scope changes are handled"
                    description="Protects both delivery and commercial alignment if requirements shift after proposal issue."
                  />
                  <div className="space-y-3">
                    {proposalDocument.changeControl.map((item) => (
                      <div
                        key={item}
                        className="flex gap-3 rounded-[18px] border border-border/65 bg-white/88 p-4"
                      >
                        <div className="mt-0.5 rounded-full bg-primary/10 p-1.5 text-primary">
                          <RefreshCw className="size-3.5" />
                        </div>
                        <p className="text-sm leading-7 text-foreground/82">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="space-y-5 border-t border-border/70 pt-8">
                <SectionIntro
                  eyebrow="Proposal Narrative"
                  title="Document body"
                  description="Core proposal sections generated from the analyzed scope and proposal package."
                />
                <div className="space-y-6">
                  {proposalDocument.sections.map((section) => (
                    <section
                      key={section.heading}
                      className="space-y-3 rounded-[22px] border border-border/65 bg-white/90 p-5 md:p-6"
                    >
                      <h6 className="text-lg font-semibold text-foreground">
                        {section.heading}
                      </h6>
                      <div className="space-y-3">
                        {section.body.map((paragraph) => (
                          <p
                            key={paragraph}
                            className="text-sm leading-7 text-foreground/82"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </section>

              <section className="grid gap-4 border-t border-border/70 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="rounded-[24px] border border-border/70 bg-white/95 p-5 md:p-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                      <FileSignature className="size-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                        Approval
                      </p>
                      <h5 className="text-xl font-semibold text-foreground">
                        Proposal sign-off path
                      </h5>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-[18px] border border-border/65 bg-accent/30 p-4">
                      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                        Provider Signatory
                      </p>
                      <p className="mt-3 text-sm font-semibold leading-6 text-foreground">
                        {proposalDocument.approvals.providerSigner}
                      </p>
                    </div>
                    <div className="rounded-[18px] border border-border/65 bg-accent/30 p-4">
                      <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                        Client Signatory
                      </p>
                      <p className="mt-3 text-sm font-semibold leading-6 text-foreground">
                        {proposalDocument.approvals.clientSigner}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-primary/15 bg-primary/[0.045] p-5 md:p-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-primary/10 p-2.5 text-primary">
                      <CheckCircle2 className="size-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                        Next Step
                      </p>
                      <h5 className="text-xl font-semibold text-foreground">
                        Recommended action to finalize proposal
                      </h5>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-7 text-foreground/82">
                    {proposalDocument.approvals.nextStep}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
