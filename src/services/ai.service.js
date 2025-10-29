export const aiService = {
  async generatePrayerGuide(topic, scripture = '') {
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.REACT_APP_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [
            {
              role: "user",
              content: `As a Christian prayer companion, provide comprehensive guidance for this prayer topic: "${topic}"${scripture ? ` with scripture reference: ${scripture}` : ''}.

Please respond ONLY with a JSON object (no markdown, no backticks) in this exact format:
{
  "background": "Detailed biblical explanation and context for this prayer topic (3-4 sentences)",
  "encouragement": "Uplifting message and spiritual admonition (2-3 sentences)",
  "scriptures": ["Scripture 1 with reference", "Scripture 2 with reference", "Scripture 3 with reference"],
  "biblicalExamples": ["Example 1: Brief story of biblical figure who prayed about this", "Example 2: Another relevant biblical example"],
  "prayerPoints": [
    {"point": "First prayer point", "subPoints": ["Sub-point A", "Sub-point B"]},
    {"point": "Second prayer point", "subPoints": ["Sub-point A", "Sub-point B"]},
    {"point": "Third prayer point", "subPoints": ["Sub-point A", "Sub-point B"]},
    {"point": "Fourth prayer point", "subPoints": ["Sub-point A", "Sub-point B"]}
  ]
}

Make it deeply biblical, encouraging, and actionable.`
            }
          ],
        })
      });

      const data = await response.json();
      const text = data.content.map(i => i.text || "").join("\n");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      
      return parsed;
    } catch (error) {
      console.error('AI generation error:', error);
      throw error;
    }
  }
};