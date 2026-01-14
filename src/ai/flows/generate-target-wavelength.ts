'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a random target wavelength location for the Wavelength Wonders game.
 *
 * The flow uses a simple prompt to request a random number between 0 and 100, representing the target location on the wavelength.
 *
 * - generateTargetWavelength - A function that calls the generateTargetWavelengthFlow and returns the target wavelength location.
 * - GenerateTargetWavelengthInput - The input type for the generateTargetWavelength function (currently empty).
 * - GenerateTargetWavelengthOutput - The return type for the generateTargetWavelength function, containing the target location.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTargetWavelengthInputSchema = z.object({});
export type GenerateTargetWavelengthInput = z.infer<
  typeof GenerateTargetWavelengthInputSchema
>;

const GenerateTargetWavelengthOutputSchema = z.object({
  targetLocation: z
    .number()
    .describe(
      'The target wavelength location, a number between 0 and 100 inclusive.'
    ),
});
export type GenerateTargetWavelengthOutput = z.infer<
  typeof GenerateTargetWavelengthOutputSchema
>;

export async function generateTargetWavelength(): Promise<GenerateTargetWavelengthOutput> {
  return generateTargetWavelengthFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateTargetWavelengthPrompt',
  input: {schema: GenerateTargetWavelengthInputSchema},
  output: {schema: GenerateTargetWavelengthOutputSchema},
  prompt: `Generate a random integer between 0 and 100 inclusive.
    Return the number in JSON format.`, 
});

const generateTargetWavelengthFlow = ai.defineFlow(
  {
    name: 'generateTargetWavelengthFlow',
    inputSchema: GenerateTargetWavelengthInputSchema,
    outputSchema: GenerateTargetWavelengthOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
