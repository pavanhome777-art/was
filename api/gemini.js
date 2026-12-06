// Vercel Serverless Function: /api/gemini
// Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "GEMINI_API_KEY is not configured in Vercel Environment Variables."
    });
  }

  try {
    const { calcType, amount, rate, years, riskProfile, question } = req.body || {};

    const prompt = question
      ? `You are MakeCapital AI Financial Advisor for Indian investors.
User's Calculator Context: Mode=${calcType}, Amount=₹${amount}, Expected Return=${rate}%, Horizon=${years} years, Risk Profile=${riskProfile}.
User Question: "${question}"
Give a concise, practical, SEBI-aware Indian investment answer (max 3-4 sentences) mentioning specific Indian asset categories (Large/Mid/Small Cap MFs, AAA Corporate Bonds, SFB FDs with DICGC ₹5L rule, or Pre-IPO satellite) where relevant.`
      : `You are MakeCapital AI Financial Advisor for Indian investors.
Analyze this investor's calculation:
- Mode: ${calcType}
- Amount: ₹${amount}
- Target Return: ${rate}% p.a.
- Horizon: ${years} years
- Risk Profile: ${riskProfile}

Return ONLY valid JSON (no markdown) with this exact structure:
{
  "analysis": "2-sentence personalized Indian investment strategy for these exact numbers.",
  "funds": [
    { "name": "Fund/Asset 1", "type": "Category & Horizon", "ret": "Expected/5Y Return" },
    { "name": "Fund/Asset 2", "type": "Category & Horizon", "ret": "Expected/5Y Return" },
    { "name": "Fund/Asset 3", "type": "Category & Horizon", "ret": "Expected/5Y Return" }
  ]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4 }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: "Gemini API error", details: errText });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (question) {
      return res.status(200).json({ reply: text.trim() });
    }

    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch Gemini advice", details: err.message });
  }
}
