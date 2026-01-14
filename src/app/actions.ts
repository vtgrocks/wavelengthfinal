
'use server';

import { analyzeCluePhrase } from '@/ai/flows/analyze-clue-phrase';
import { generateTargetWavelength } from '@/ai/flows/generate-target-wavelength';
import { z } from 'zod';

export async function getNewTarget(): Promise<{ data?: number, error?: string }> {
  try {
    const result = await generateTargetWavelength();
    if (result.targetLocation === undefined) {
      throw new Error("AI failed to provide a target location.");
    }
    return { data: result.targetLocation };
  } catch (error) {
    console.error('Error generating target wavelength:', error);
    // Fallback to a random number generated on the server if AI fails
    const fallbackTarget = Math.floor(Math.random() * 101);
    return { data: fallbackTarget, error: 'AI is unavailable, using a random number.' };
  }
}

const clueSchema = z.object({
  clue: z.string().min(3, 'Clue must be at least 3 characters long.').max(100, 'Clue must be 100 characters or less.'),
});

export async function getClueAnalysis(clue: string): Promise<{ words?: string; error?: string }> {
  const validation = clueSchema.safeParse({ clue });
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  try {
    const result = await analyzeCluePhrase({ cluePhrase: validation.data.clue });
    return { words: result.associatedWords };
  } catch (error) {
    console.error('Error analyzing clue:', error);
    return { error: 'Failed to analyze clue.' };
  }
}
