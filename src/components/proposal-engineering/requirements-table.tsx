"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Requirement } from "@/lib/proposal-analysis";

type RequirementsTableProps = {
  requirements: Requirement[];
};

const priorityClasses: Record<Requirement["priority"], string> = {
  Critical: "bg-red-100 text-red-800",
  High: "bg-amber-100 text-amber-800",
  Medium: "bg-blue-100 text-blue-800",
  Low: "bg-slate-100 text-slate-700",
};

const categoryClasses: Record<Requirement["category"], string> = {
  Technical: "bg-emerald-100 text-emerald-800",
  Integration: "bg-cyan-100 text-cyan-800",
  Data: "bg-indigo-100 text-indigo-800",
  Security: "bg-rose-100 text-rose-800",
  Infrastructure: "bg-slate-100 text-slate-800",
  Deliverable: "bg-lime-100 text-lime-800",
  Timeline: "bg-orange-100 text-orange-800",
  Compliance: "bg-fuchsia-100 text-fuchsia-800",
  "Commercial Input": "bg-stone-100 text-stone-800",
};

export function RequirementsTable({ requirements }: RequirementsTableProps) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-border/80 bg-white/96">
      <Table>
        <TableHeader className="bg-muted/60">
          <TableRow className="hover:bg-muted/60">
            <TableHead className="min-w-24">ID</TableHead>
            <TableHead className="min-w-[360px]">Requirement</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead className="min-w-40">Source Section</TableHead>
            <TableHead>Confidence</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requirements.map((requirement) => (
            <TableRow key={requirement.id} className="align-top">
              <TableCell className="font-medium text-foreground">
                {requirement.id}
              </TableCell>
              <TableCell className="whitespace-normal text-sm leading-6 text-foreground">
                {requirement.requirement}
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={categoryClasses[requirement.category]}
                >
                  {requirement.category}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={priorityClasses[requirement.priority]}
                >
                  {requirement.priority}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {requirement.sourceSection}
              </TableCell>
              <TableCell className="font-medium text-foreground">
                {Math.round(requirement.confidence * 100)}%
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
