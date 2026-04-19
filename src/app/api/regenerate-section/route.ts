import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";

export const runtime = "nodejs";

const regenerateSectionSchema = z.object({
  body: z.array(z.string()).min(1).max(4),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sectionHeading?: string;
      currentBody?: string[];
      proposalTitle?: string;
      executiveSummary?: string;
      openQuestions?: string[];
      risks?: string[];
      clientNotes?: string;
    };

    if (!body.sectionHeading || !Array.isArray(body.currentBody)) {
      return Response.json(
        { error: "sectionHeading and currentBody are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "OPENAI_API_KEY is missing." },
        { status: 500 }
      );
    }

    const client = new OpenAI({ apiKey });
    const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";

    const response = await client.responses.parse({
      model,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "You are refining one section of a professional proposal draft.",
                "Keep the tone concise, business-professional, and suitable for B2B delivery proposals.",
                "Return 1 to 4 short paragraphs only for the requested section.",
                "Do not add markdown bullets or headings.",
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
                `Proposal title: ${body.proposalTitle ?? "Proposal Draft"}`,
                `Section heading: ${body.sectionHeading}`,
                `Current section body: ${body.currentBody.join("\n\n")}`,
                `Executive summary: ${body.executiveSummary ?? ""}`,
                `Risks: ${(body.risks ?? []).join(" | ")}`,
                `Open questions: ${(body.openQuestions ?? []).join(" | ")}`,
                `Client notes: ${body.clientNotes ?? ""}`,
              ].join("\n\n"),
            },
          ],
        },
      ],
      text: {
        format: zodTextFormat(
          regenerateSectionSchema,
          "proposal_section_regeneration"
        ),
      },
    });

    if (!response.output_parsed) {
      return Response.json(
        { error: "No regenerated section content returned." },
        { status: 502 }
      );
    }

    return Response.json({
      status: "success",
      data: response.output_parsed,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected regeneration error.";

    return Response.json({ error: message }, { status: 500 });
  }
}
