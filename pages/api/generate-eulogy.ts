import { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { name, relationship, memory, traits } = req.body;

  if (!name || !relationship || !memory || !traits) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const prompt = `
Write a heartfelt eulogy for someone named ${name}, who was described as ${traits}. 
They were a ${relationship} to the speaker. Include this cherished memory: "${memory}".
Make it warm, personal, and suitable to read at a memorial service.
`;

  try {
    const chat = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
    });

    const eulogy = chat.choices[0].message.content?.trim();
    return res.status(200).json({ eulogy });
  } catch (error) {
    console.error('[OpenAI Error]', error);
    return res.status(500).json({ error: 'Failed to generate eulogy' });
  }
}
