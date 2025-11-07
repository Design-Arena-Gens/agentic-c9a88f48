import { NextResponse } from 'next/server';
import { generateAutobiographyDraft } from '@/lib/gemini';
import { AutobiographySections, WritingStyle } from '@/types/autobiography';

export async function POST(request: Request) {
  try {
    const { sections, style } = (await request.json()) as {
      sections: AutobiographySections;
      style: WritingStyle;
    };

    if (!sections || !style) {
      return NextResponse.json({ error: 'Missing sections or style.' }, { status: 400 });
    }

    const content = await generateAutobiographyDraft({ sections, style });
    return NextResponse.json({ content });
  } catch (error) {
    console.error('Generate story error', error);
    return NextResponse.json({ error: 'Failed to generate story.' }, { status: 500 });
  }
}
