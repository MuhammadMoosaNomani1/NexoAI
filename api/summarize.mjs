export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.COHERE_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: "COHERE_API_KEY missing in local .env" });
  }

  try {
    const { text } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "No text provided" });
    }

    const safeText = text.substring(0, 60000);

    const prompt = `You are an expert document summarizer. Summarize this PDF content. 
CRITICAL RULE: You MUST format all section headers using the "## " prefix (e.g., "## Project Overview"). 
DO NOT use asterisks (**) for bolding headers. Keep it comprehensive with bullet points.\n\nContent:\n${safeText}`;

    const cohereResponse = await fetch("https://api.cohere.com/v2/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      body: JSON.stringify({
        model: "command-r-plus-08-2024", // Updated to the valid, current model string
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    const data = await cohereResponse.json();

    if (!cohereResponse.ok) {
      return res.status(cohereResponse.status).json({
        error: data.message || `API Error status: ${cohereResponse.status}`,
      });
    }

    if (data.message?.content?.[0]?.text) {
      return res
        .status(200)
        .json({ summary: data.message.content[0].text.trim() });
    } else {
      return res.status(500).json({
        error:
          "Could not parse text track out of V2 API response structural layers.",
      });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
