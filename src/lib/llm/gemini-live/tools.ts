export const GEMINI_LIVE_PDF_FUNCTION_DECLARATIONS = [
  {
    description:
      "Fetches plain text from the currently open PDF. Use this before answering questions about the PDF contents.",
    name: "fetch_current_pdf_text",
    parametersJsonSchema: {
      additionalProperties: false,
      properties: {
        page: {
          description:
            "Optional 1-based page number. If omitted, use the viewer's current page.",
          minimum: 1,
          type: "integer",
        },
      },
      type: "object",
    },
  },
  {
    description:
      "Navigates the PDF viewer to a specific 1-based page number in the currently open PDF.",
    name: "go_to",
    parametersJsonSchema: {
      additionalProperties: false,
      properties: {
        page: {
          description: "The 1-based page number to navigate to.",
          minimum: 1,
          type: "integer",
        },
      },
      required: ["page"],
      type: "object",
    },
  },
];

export const GEMINI_LIVE_PDF_TOOLS = [
  {
    functionDeclarations: GEMINI_LIVE_PDF_FUNCTION_DECLARATIONS,
  },
];
