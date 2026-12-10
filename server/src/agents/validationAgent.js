const aiClient = require("./aiClient");

async function validationAgent(summaryAgentAns, query) {


    console.log("validationAgent executing");


    const prompt = `
Return exactly one valid JSON object. Do not use markdown or add text outside JSON.

The JSON must contain these exact top-level fields:
- answer: a concise string answering the query
- summary: a non-empty string
- papers: an array of paper objects
- validation: an object

Query:
${query}

Summary Agent Output:
${summaryAgentAns}

Rules:
1. Set "summary" to the complete Summary Agent Output above. Do not omit it and do not replace it with an empty string.
2. Set "answer" to a concise 2-4 sentence response derived from the summary.
3. Extract paper objects from the Summary Agent Output:
   - paperId: non-empty string
   - title: non-empty string
   - authors: non-empty array of strings
   - url: non-empty string, or "not provided"
4. Set "validation" to:
   {"isValid": true, "score": 0.9, "feedback": "Output validated against the provided summary.", "citations": ["paperId values used"]}

If the query or summary is unclear, use:
{
  "answer": "The query is unclear; please provide a more specific research topic.",
  "summary": "No summary available for this query.",
  "papers": [],
  "validation": {"isValid": false, "score": 0, "feedback": "Query or summary is unclear.", "citations": []}
}

Required output shape:
{
  "answer": "string",
  "summary": "string",
  "papers": [{"paperId": "string", "title": "string", "authors": ["string"], "url": "string"}],
  "validation": {"isValid": true, "score": 0.9, "feedback": "string", "citations": ["string"]}
}

Return ONLY the JSON object. The "summary" field is mandatory.
`;

    try {
        const messages = [
            {
                role: "user",
                content: prompt
            }
        ];

        const output = await aiClient.generateContent(messages, { type: "json_object" });
        console.log("AI Model API response received");

        const validationAgentAns = output;
        console.log("HERE IS THE VALIDATION AGENT ANS", validationAgentAns)
        if (!validationAgentAns || validationAgentAns.trim() === '') {
            console.error("Empty output from AI Model.");
            throw new Error("Model returned empty response.");
        }

        // Strip markdown code blocks if present (```json ... ``` or ``` ... ```)
        let cleanedResponse = validationAgentAns.trim();
        // Remove ```json at the start
        if (cleanedResponse.startsWith('```json')) {
            cleanedResponse = cleanedResponse.slice(7); // Remove ```json
        } else if (cleanedResponse.startsWith('```')) {
            cleanedResponse = cleanedResponse.slice(3); // Remove ```
        }

        // Remove ``` at the end
        if (cleanedResponse.endsWith('```')) {
            cleanedResponse = cleanedResponse.slice(0, -3);
        }

        cleanedResponse = cleanedResponse.trim();

        console.log("validationAgent executed successfully");

        return cleanedResponse;
    } catch (error) {
        console.error("Error in validation agent:", error.message);
        throw new Error(error?.message || 'validationAgent failed');
    }
}

module.exports = validationAgent;