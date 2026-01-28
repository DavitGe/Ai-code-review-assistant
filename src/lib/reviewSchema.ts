import { z } from "zod";

export const ReviewSchema = z.object({
  summary: z.object({
    overallQuality: z.enum(["excellent", "good", "fair", "poor"]),
    mainConcerns: z.array(z.string())
  }),
  issues: z.array(
    z.object({
      id: z.string(),
      category: z.enum([
        "bug",
        "performance",
        "security",
        "style",
        "architecture"
      ]),
      severity: z.enum(["critical", "warning", "suggestion"]),
      description: z.string(),
      lineRange: z.object({
        start: z.number(),
        end: z.number()
      }),
      recommendation: z.string()
    })
  ),
  positiveNotes: z.array(z.string()),
  finalRecommendation: z.enum([
    "approve",
    "approve_with_changes",
    "request_changes"
  ])
});
