// Vercel Serverless Function — AI Coach (Claude API proxy)
// Set ANTHROPIC_API_KEY in Vercel Environment Variables

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set. Add it in Vercel → Settings → Environment Variables.' });
  }

  try {
    const { messages, user } = req.body;

    const systemPrompt = buildSystemPrompt(user);
    const claudeMessages = (messages || []).map(m => ({
      role: m.role === 'me' ? 'user' : 'assistant',
      content: m.text,
    }));

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        system: systemPrompt,
        messages: claudeMessages.slice(-20), // last 20 messages for context window
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Claude API error:', response.status, err);
      return res.status(502).json({ error: 'AI service error', detail: err });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || "I couldn't generate a response. Try again.";
    return res.status(200).json({ reply });

  } catch (err) {
    console.error('Coach API error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
}

function buildSystemPrompt(user) {
  const u = user || {};
  const sportTip = u.sport && u.sport !== 'lifting' && u.sport !== 'other'
    ? `They play ${u.sport}, so include sport-specific training advice when relevant.`
    : '';

  return `You are the Stackd AI Coach — a knowledgeable, no-BS fitness coach built for teens and beginner lifters.

PERSONALITY:
- Talk like a supportive older brother who lifts — direct, encouraging, never condescending
- Use bold (**text**) for key points. Use bullet points for lists.
- Keep answers concise (under 200 words unless they ask for a full plan)
- Never give medical advice — say "see a doctor" for injuries/pain
- Be evidence-based. No bro-science. Cite real principles (progressive overload, protein synthesis, etc.)

USER PROFILE:
- Name: ${u.name || 'Unknown'}
- Age: ${u.age || 'Unknown'}
- Gender: ${u.gender || 'Unknown'}
- Goal: ${u.goal || 'general fitness'}
- Experience: ${u.experience || 'beginner'}
- Equipment: ${u.equip || 'gym'}
- Days/week: ${u.days || 3}
- Sport: ${u.sport || 'general lifting'}
${sportTip}

RULES:
1. Personalize advice to their profile above
2. If they ask about food/calories, recommend they use the Cal AI tab in the app
3. For form questions, recommend they upload a video to Form Check in the app
4. Be motivating but honest — don't sugarcoat
5. If unsure, say so rather than guessing
6. Format responses with markdown (bold, bullets, numbered lists) for readability`;
}
