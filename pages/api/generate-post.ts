import { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { eulogy, platform } = req.body;

  if (!eulogy || !platform) {
    return res.status(400).json({ error: 'Missing eulogy or platform' });
  }

  const prompt = `
Turn the following eulogy into a short, heartfelt social media post formatted for ${platform}. 
Keep it respectful and appropriate in tone. Use platform-appropriate length and hashtags if suitable.

Eulogy:
${eulogy}
`;

  try {
    const chat = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
    });

    const post = chat.choices[0].message.content?.trim();
    return res.status(200).json({ post });
  } catch (error) {
    console.error('[OpenAI Error]', error);
    return res.status(500).json({ error: 'Failed to generate post' });
  }
}
