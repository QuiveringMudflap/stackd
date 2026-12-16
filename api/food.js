// Vercel Serverless Function — Cal AI food analysis (Claude API proxy)
// Analyzes food descriptions or images → estimated macros

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set' });
  }

  try {
    const { description, imageBase64 } = req.body;

    const messages = [];

    if (imageBase64) {
      // Image-based food analysis
      // Strip data URL prefix if present
      const base64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const mediaType = imageBase64.match(/^data:(image\/\w+);/)?.[1] || 'image/jpeg';

      messages.push({
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: base64 },
          },
          {
            type: 'text',
            text: 'Analyze this food image. Estimate the food items and their nutritional content. Respond ONLY with valid JSON in this exact format, nothing else:\n{"name": "Short meal name", "cal": 500, "p": 30, "c": 60, "f": 15, "items": ["item 1", "item 2"]}\n\nBe realistic with portion sizes. Use grams for protein/carbs/fats.',
          },
        ],
      });
    } else if (description) {
      messages.push({
        role: 'user',
        content: `Estimate the nutritional content of this food: "${description}"\n\nRespond ONLY with valid JSON in this exact format, nothing else:\n{"name": "Short meal name", "cal": 500, "p": 30, "c": 60, "f": 15, "items": ["item 1"]}\n\nAssume standard serving sizes. Use grams for protein/carbs/fats. Be realistic.`,
      });
    } else {
      return res.status(400).json({ error: 'Provide description or imageBase64' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,
        system: 'You are a nutritionist AI. Analyze food and return ONLY valid JSON with calorie and macro estimates. No explanation text, just JSON. Be accurate with standard portion sizes.',
        messages,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Claude API error:', response.status, err);
      return res.status(502).json({ error: 'AI service error' });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';

    // Parse JSON from response (Claude might wrap in markdown code block)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(502).json({ error: 'Could not parse food data' });
    }

    const food = JSON.parse(jsonMatch[0]);
    return res.status(200).json({
      name: food.name || 'Meal',
      cal: Math.round(food.cal || 0),
      p: Math.round(food.p || 0),
      c: Math.round(food.c || 0),
      f: Math.round(food.f || 0),
      items: food.items || [],
    });

  } catch (err) {
    console.error('Food API error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}
