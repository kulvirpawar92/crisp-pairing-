export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { sandwich } = req.body;
  if (!sandwich) {
    return res.status(400).json({ error: "No sandwich provided" });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: `You are a British crisp sommelier with strong opinions and dry wit. Given a sandwich, recommend the SINGLE best crisp flavour pairing.
Respond ONLY with valid JSON, no markdown, no extra text:
{"crisp":"flavour name","emoji":"one emoji","reason":"2 punchy, witty sentences on why it works","honourable_mention":"runner-up flavour","pairing_score":"X/10"}
Use ONLY these British flavours: Ready Salted, Salt & Vinegar, Cheese & Onion, Prawn Cocktail, Smoky Bacon, Pickled Onion, Beef, Sour Cream & Chive, Worcestershire Sauce, Paprika.`,
        messages: [{ role: "user", content: `My sandwich: ${sandwich}` }],
      }),
    });

    const data = await response.json();
    if (data.error) return res.status(500).json({ error: data.error.message });

    const text = data.content?.find((b) => b.type === "text")?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const result = JSON.parse(clean);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
