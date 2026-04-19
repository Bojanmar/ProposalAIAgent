"use client";

import { FileStack, HelpCircle, Layers3, ListChecks, ScanSearch } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalysisSummary } from "@/lib/proposal-analysis";

const summaryIcons = [FileStack, ScanSearch, Layers3, ListChecks, HelpCircle];

type AnalysisSummaryCardsProps = {
  summary: AnalysisSummary;
};

export function AnalysisSummaryCards({ summary }: AnalysisSummaryCardsProps) {
  const items = [
    { label: "Document Type", value: summary.documentType },
    { label: "Detected Project Type", value: summary.detectedProjectType },
    { label: "Scope Complexity", value: summary.scopeComplexity },
    {
      label: "Extracted Requirements Count",
      value: String(summary.extractedRequirementsCount),
    },
    { label: "Open Questions Count", value: String(summary.openQuestionsCount) },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item, index) => {
        const Icon = summaryIcons[index];

        return (
          <Card key={item.label} className="border-white/80 bg-white/95">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
                  Summary
                </span>
                <div className="rounded-full bg-primary/10 p-2 text-primary">
                  <Icon className="size-4" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                {item.label}
              </p>
              <CardTitle className="text-lg leading-6 text-foreground">
                {item.value}
              </CardTitle>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
