import { createDeepSeek } from '@ai-sdk/deepseek';
import { generateText } from 'ai';

function getDeepSeekClient() {
  return createDeepSeek({ apiKey: process.env.DEEPSEEK_API_KEY ?? '' });
}

export async function POST(req: Request) {
  const { documentText, documentType, focusAreas } = await req.json();

  const prompt = `You are a senior legal document analyst specializing in contract review, clause analysis, and legal risk assessment.

Analyze the following legal document and produce a comprehensive redlined report.

**Document Type:** ${documentType || 'General Legal Document'}
**Focus Areas:** ${focusAreas || 'All areas'}

**DOCUMENT TO ANALYZE:**
${documentText}

**INSTRUCTIONS:**
Provide a detailed legal document analysis including:

1. **Document Summary** — Brief overview of the document type, parties involved, and key purpose
2. **Tracked Changes & Redlines** — Use markdown formatting to show:
   - [ADDED] for new text that was inserted
   - [DELETED] for text that should be removed
   - [REVISED] for text that needs modification with suggested replacement
3. **Clause-by-Clause Analysis** — Break down each major clause with:
   - Clause number/name
   - Purpose of the clause
   - Risk level (LOW / MEDIUM / HIGH / CRITICAL)
   - Potential issues or concerns
   - Recommended action
4. **Risk Matrix** — Summary table of all identified risks with severity
5. **Key Recommendations** — Top 5 priority actions to address before signing or finalizing
6. **Definitions Check** — Flag any undefined terms or ambiguous language
7. **Regulatory Considerations** — Note any compliance implications

Format the output as clean markdown with proper headers, tables, and code blocks where appropriate. Be thorough and professional.`;

  const client = getDeepSeekClient();
  const model = client('deepseek-chat');

  const { text } = await generateText({ model, prompt });

  return new Response(text, { status: 200, headers: { 'Content-Type': 'text/plain' } });
}
