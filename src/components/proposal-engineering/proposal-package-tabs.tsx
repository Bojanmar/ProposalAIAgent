"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ProposalPackage } from "@/lib/proposal-analysis";

type ProposalPackageTabsProps = {
  proposalPackage: ProposalPackage;
};

type SectionKey =
  | "executive-summary"
  | "deliverables"
  | "assumptions"
  | "exclusions"
  | "risks"
  | "open-questions";

export function ProposalPackageTabs({
  proposalPackage,
}: ProposalPackageTabsProps) {
  const [activeSection, setActiveSection] =
    useState<SectionKey>("executive-summary");

  const sections = [
    {
      key: "executive-summary" as const,
      label: "Executive Summary",
      content: <ExecutiveSummary text={proposalPackage.executiveSummary} />,
    },
    {
      key: "deliverables" as const,
      label: "Deliverables",
      content: (
        <DetailList
          items={proposalPackage.deliverables}
          tone="from-emerald-50 to-white"
        />
      ),
    },
    {
      key: "assumptions" as const,
      label: "Assumptions",
      content: (
        <DetailList
          items={proposalPackage.assumptions}
          tone="from-cyan-50 to-white"
        />
      ),
    },
    {
      key: "exclusions" as const,
      label: "Exclusions",
      content: (
        <DetailList
          items={proposalPackage.exclusions}
          tone="from-stone-50 to-white"
        />
      ),
    },
    {
      key: "risks" as const,
      label: "Risks",
      content: (
        <DetailList
          items={proposalPackage.risks}
          tone="from-rose-50 to-white"
        />
      ),
    },
    {
      key: "open-questions" as const,
      label: "Open Questions",
      content: (
        <DetailList
          items={proposalPackage.openQuestions}
          tone="from-amber-50 to-white"
        />
      ),
    },
  ];

  const active = sections.find((section) => section.key === activeSection)!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {sections.map((section) => {
          const isActive = section.key === activeSection;

          return (
            <button
              key={section.key}
              type="button"
              onClick={() => setActiveSection(section.key)}
              className={[
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:bg-accent hover:text-foreground",
              ].join(" ")}
            >
              {section.label}
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden border-white/80 bg-white/96">
        <CardContent className="space-y-5 p-6 md:p-7">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-semibold tracking-tight text-foreground">
                {active.label}
              </h3>
              <p className="text-sm text-muted-foreground">
                {getSectionDescription(active.key)}
              </p>
            </div>
            <Badge
              variant="secondary"
              className="w-fit rounded-full bg-secondary px-3 py-1 text-secondary-foreground"
            >
              {getSectionCountLabel(active.key, proposalPackage)}
            </Badge>
          </div>

          <div className="rounded-[24px] border border-border/70 bg-gradient-to-br from-white to-accent/35 p-5 md:p-6">
            {active.content}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ExecutiveSummary({ text }: { text: string }) {
  return (
    <p className="max-w-4xl text-base leading-8 text-foreground/85">{text}</p>
  );
}

function DetailList({ items, tone }: { items: string[]; tone: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item, index) => (
        <div
          key={item}
          className={`rounded-[20px] border border-border/80 bg-gradient-to-br ${tone} p-4`}
        >
          <p className="mb-2 text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Item {index + 1}
          </p>
          <p className="text-sm leading-7 text-foreground">{item}</p>
        </div>
      ))}
    </div>
  );
}

function getSectionCountLabel(
  key: SectionKey,
  proposalPackage: ProposalPackage
) {
  if (key === "executive-summary") return "Narrative summary";
  if (key === "deliverables")
    return `${proposalPackage.deliverables.length} items`;
  if (key === "assumptions")
    return `${proposalPackage.assumptions.length} items`;
  if (key === "exclusions")
    return `${proposalPackage.exclusions.length} items`;
  if (key === "risks") return `${proposalPackage.risks.length} items`;

  return `${proposalPackage.openQuestions.length} items`;
}

function getSectionDescription(key: SectionKey) {
  if (key === "executive-summary") {
    return "A concise narrative view of the opportunity and scope posture.";
  }
  if (key === "deliverables") {
    return "What the proposal is expected to include in the delivery scope.";
  }
  if (key === "assumptions") {
    return "Conditions that need to hold true for the scope and estimate.";
  }
  if (key === "exclusions") {
    return "What is intentionally outside the current proposal boundary.";
  }
  if (key === "risks") {
    return "Issues that may affect pricing, delivery, or technical approach.";
  }

  return "Clarifications that should be resolved before final proposal submission.";
}
