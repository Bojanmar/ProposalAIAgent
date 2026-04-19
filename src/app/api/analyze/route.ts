import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { toFile } from "openai/uploads";
import { z } from "zod";

import {
  demoAnalysis,
  demoDocumentContents,
  demoFileName,
  defaultProposalSettings,
} from "@/lib/proposal-analysis";

export const runtime = "nodejs";

const categoryEnum = z.enum([
  "Technical",
  "Integration",
  "Data",
  "Security",
  "Infrastructure",
  "Deliverable",
  "Timeline",
  "Compliance",
  "Commercial Input",
]);

const priorityEnum = z.enum(["Critical", "High", "Medium", "Low"]);
const complexityEnum = z.enum(["Low", "Medium", "Medium-High", "High"]);
const rateCardItemSchema = z.object({
  role: z.string(),
  hourlyRate: z.number().int().nonnegative(),
});
const rateCardSchema = z.array(rateCardItemSchema).min(1);

const analysisSchema = z.object({
  summary: z.object({
    documentType: z.string(),
    detectedProjectType: z.string(),
    scopeComplexity: complexityEnum,
    extractedRequirementsCount: z.number().int(),
    openQuestionsCount: z.number().int(),
  }),
  requirements: z
    .array(
      z.object({
        id: z.string(),
        requirement: z.string(),
        category: categoryEnum,
        priority: priorityEnum,
        sourceSection: z.string(),
        confidence: z.number().min(0).max(1),
      })
    )
    .min(12)
    .max(18),
  proposalPackage: z.object({
    executiveSummary: z.string(),
    deliverables: z.array(z.string()).min(5).max(7),
    assumptions: z.array(z.string()).min(4).max(6),
    exclusions: z.array(z.string()).min(3).max(5),
    risks: z.array(z.string()).min(4).max(6),
    openQuestions: z.array(z.string()).min(4).max(6),
  }),
});

const proposalDocumentSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  preparedBy: z.string(),
  preparedFor: z.string(),
  proposalDate: z.string(),
  validityPeriod: z.string(),
  targetTimeline: z.string(),
  currency: z.string(),
  pricingBasis: z.string(),
  commercialSummary: z.string(),
  commercialNotes: z.array(z.string()).min(2).max(5),
  rateCard: z.array(rateCardItemSchema.extend({ hourlyRate: z.number().int().positive() })).min(3).max(8),
  estimatedEffort: z
    .array(
      z.object({
        role: z.string(),
        estimatedHours: z.number().int().nonnegative(),
      })
    )
    .min(3)
    .max(8),
  paymentSchedule: z
    .array(
      z.object({
        label: z.string(),
        percentage: z.number().int().min(1).max(100),
        description: z.string(),
      })
    )
    .min(3)
    .max(5),
  changeControl: z.array(z.string()).min(2).max(4),
  approvals: z.object({
    providerSigner: z.string(),
    clientSigner: z.string(),
    nextStep: z.string(),
  }),
  sections: z
    .array(
      z.object({
        heading: z.string(),
        body: z.array(z.string()).min(1).max(4),
      })
    )
    .min(5)
    .max(8),
});

const draftAnalysisSchema = z.object({
  documentOverview: z.object({
    documentType: z.string(),
    detectedProjectType: z.string(),
    scopeComplexity: complexityEnum,
  }),
  extractedRequirements: z
    .array(
      z.object({
        requirement: z.string(),
        category: categoryEnum,
        priority: priorityEnum,
        sourceSection: z.string(),
        confidence: z.number().min(0).max(1),
      })
    )
    .min(10)
    .max(20),
  proposalSignals: z.object({
    executiveSummary: z.string(),
    deliverables: z.array(z.string()).min(4).max(8),
    assumptions: z.array(z.string()).min(3).max(8),
    exclusions: z.array(z.string()).min(2).max(6),
    risks: z.array(z.string()).min(3).max(8),
    openQuestions: z.array(z.string()).min(3).max(8),
  }),
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const maybeFile = formData.get("file");
    const maybeNotes = formData.get("clientNotes");
    const maybeFileName = formData.get("fileName");
    const maybeProviderCompany = formData.get("providerCompany");
    const maybeClientCompany = formData.get("clientCompany");
    const maybeTargetTimeline = formData.get("targetTimeline");
    const maybeCurrency = formData.get("currency");
    const maybeRateCard = formData.get("rateCard");

    const clientNotes =
      typeof maybeNotes === "string" ? maybeNotes.trim() : demoAnalysis.clientNotes;
    const fallbackFileName =
      typeof maybeFileName === "string" && maybeFileName.trim()
        ? maybeFileName.trim()
        : demoFileName;
    const providerCompany =
      typeof maybeProviderCompany === "string" && maybeProviderCompany.trim()
        ? maybeProviderCompany.trim()
        : defaultProposalSettings.providerCompany;
    const clientCompany =
      typeof maybeClientCompany === "string" && maybeClientCompany.trim()
        ? maybeClientCompany.trim()
        : defaultProposalSettings.clientCompany;
    const targetTimeline =
      typeof maybeTargetTimeline === "string" && maybeTargetTimeline.trim()
        ? maybeTargetTimeline.trim()
        : defaultProposalSettings.targetTimeline;
    const currency =
      typeof maybeCurrency === "string" && maybeCurrency.trim()
        ? maybeCurrency.trim()
        : defaultProposalSettings.currency;
    const rateCard = (
      typeof maybeRateCard === "string" && maybeRateCard.trim()
        ? rateCardSchema.parse(JSON.parse(maybeRateCard))
        : defaultProposalSettings.rateCard
    ).map((item) => ({
      role: item.role,
      hourlyRate: item.hourlyRate,
    }));

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          error:
            "OPENAI_API_KEY is missing. Add it to your environment to run live document analysis.",
        },
        { status: 500 }
      );
    }

    const client = new OpenAI({ apiKey });
    const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";

    let sourceFileName = fallbackFileName;
    const userContent: Array<
      | { type: "input_text"; text: string }
      | { type: "input_file"; file_id: string }
    > = [
      {
        type: "input_text",
        text: [
          "Analyze the supplied scope material for proposal engineering.",
          "Return structured requirements and a proposal package.",
          "Use concise language suitable for enterprise proposal workflows.",
          clientNotes
            ? `Additional client notes: ${clientNotes}`
            : "No additional client notes were provided.",
          `Proposal will be prepared by ${providerCompany} for ${clientCompany}.`,
          `Target timeline: ${targetTimeline}.`,
          `Commercial currency: ${currency}.`,
        ].join("\n"),
      },
    ];

    if (maybeFile instanceof File && maybeFile.size > 0) {
      sourceFileName = maybeFile.name;
      const uploadedFile = await client.files.create({
        file: await toFile(await maybeFile.arrayBuffer(), maybeFile.name, {
          type: maybeFile.type || "application/octet-stream",
        }),
        purpose: "user_data",
      });

      userContent.unshift({
        type: "input_file",
        file_id: uploadedFile.id,
      });
    } else {
      userContent.push({
        type: "input_text",
        text: `Demo scope content:\n${demoDocumentContents}`,
      });
    }

    const phaseOneResponse = await client.responses.parse({
      model,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "You convert RFQs, SoWs, and technical specifications into proposal engineering signals.",
                "This is phase one of the pipeline.",
                "Extract the raw requirements and proposal signals from the source material.",
                "Do not worry yet about final formatting polish.",
              ].join("\n"),
            },
          ],
        },
        {
          role: "user",
          content: userContent,
        },
      ],
      text: {
        format: zodTextFormat(draftAnalysisSchema, "proposal_analysis_draft"),
      },
    });

    if (!phaseOneResponse.output_parsed) {
      return Response.json(
        {
          error:
            "Phase one extraction returned no structured output. Please retry.",
        },
        { status: 502 }
      );
    }

    const phaseOne = phaseOneResponse.output_parsed;
    const phaseTwoResponse = await client.responses.parse({
      model,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "You are phase two of the proposal engineering pipeline.",
                "Refine and normalize a draft extraction into final proposal-ready structured output.",
                "Deduplicate overlaps, tighten wording, calibrate confidence, and ensure final counts match actual list lengths.",
                "Assign requirement IDs sequentially as REQ-001, REQ-002, and so on.",
                "Return only the requested final schema.",
              ].join("\n"),
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: [
                `Source file name: ${sourceFileName}`,
                clientNotes
                  ? `Client notes: ${clientNotes}`
                  : "No additional client notes were provided.",
                "Phase one draft extraction JSON:",
                JSON.stringify(phaseOne, null, 2),
              ].join("\n\n"),
            },
          ],
        },
      ],
      text: {
        format: zodTextFormat(analysisSchema, "proposal_analysis"),
      },
    });

    if (!phaseTwoResponse.output_parsed) {
      return Response.json(
        {
          error:
            "Phase two normalization returned no structured output. Please retry.",
        },
        { status: 502 }
      );
    }

    const parsed = phaseTwoResponse.output_parsed;
    const phaseThreeResponse = await client.responses.parse({
      model,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "You are phase three of the proposal engineering pipeline.",
                "Create a clean proposal draft preview from the final structured analysis.",
                "Write concise business-professional language suitable for a proposal document preview.",
                "Include serious proposal elements such as prepared by, prepared for, issue date, validity period, target timeline, and a commercial summary based on hourly rates.",
                "For estimatedEffort, return one row per supplied rate card role and provide only estimatedHours for each role.",
                "Also include a realistic payment schedule, change control statements, and approval placeholders suitable for a professional proposal.",
                "Make the effort mix commercially plausible for an MVP digital reporting platform proposal.",
                "Return only the requested proposal document schema.",
              ].join("\n"),
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: [
                `Source file name: ${sourceFileName}`,
                `Prepared by: ${providerCompany}`,
                `Prepared for: ${clientCompany}`,
                `Target timeline: ${targetTimeline}`,
                `Currency: ${currency}`,
                `Rate card JSON: ${JSON.stringify(rateCard)}`,
                "Final structured analysis JSON:",
                JSON.stringify(parsed, null, 2),
              ].join("\n\n"),
            },
          ],
        },
      ],
      text: {
        format: zodTextFormat(proposalDocumentSchema, "proposal_document"),
      },
    });

    if (!phaseThreeResponse.output_parsed) {
      return Response.json(
        {
          error:
            "Phase three proposal drafting returned no structured output. Please retry.",
        },
        { status: 502 }
      );
    }

    const parsedProposalDocument = phaseThreeResponse.output_parsed;
    const estimatedEffort = rateCard.map((rateItem) => {
      const matchingEstimate = parsedProposalDocument.estimatedEffort.find(
        (estimate) => estimate.role === rateItem.role
      );
      const estimatedHours = matchingEstimate?.estimatedHours ?? 0;

      return {
        role: rateItem.role,
        hourlyRate: rateItem.hourlyRate,
        estimatedHours,
        estimatedCost: estimatedHours * rateItem.hourlyRate,
      };
    });
    const estimatedTotalCost = estimatedEffort.reduce(
      (total, item) => total + item.estimatedCost,
      0
    );
    const proposalDocument = {
      ...parsedProposalDocument,
      rateCard,
      estimatedEffort,
      estimatedTotalCost,
    };

    return Response.json({
      status: "success",
      analysisId: phaseThreeResponse.id,
      generatedAt: new Date().toISOString(),
      sourceDocument: sourceFileName,
      data: {
        fileName: sourceFileName,
        clientNotes:
          clientNotes || "No additional client notes provided for this analysis run.",
        settings: {
          providerCompany,
          clientCompany,
          targetTimeline,
          currency,
          rateCard,
        },
        summary: {
          ...parsed.summary,
          extractedRequirementsCount: parsed.requirements.length,
          openQuestionsCount: parsed.proposalPackage.openQuestions.length,
        },
        requirements: parsed.requirements,
        proposalPackage: parsed.proposalPackage,
        proposalDocument,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected analysis error.";

    return Response.json({ error: message }, { status: 500 });
  }
}
