// Real-time scene analysis backed by Claude's vision API.
//
// Given a captured camera frame (a local file path from vision-camera's
// takePhoto) and the surface the user is pointing at, this asks Claude what
// the camera is actually looking at and what genuinely belongs there — real
// suggestions about the user's space, not the hardcoded dummy markers.

import { aiConfig, hasApiKey } from '../../config/aiConfig';

export type AreaKey = 'room' | 'table' | 'bathroom' | 'kitchen';

export type Suggestion = {
  // Short item/idea name, e.g. "Ceramic vase" or "Geometric accent panel".
  label: string;
  // One-line reason it suits this exact space.
  note: string;
};

export type SceneAnalysis = {
  // What Claude sees in the frame, in the user's own words.
  detected: string;
  // High-level read on the space (style, lighting, free area).
  summary: string;
  // Concrete things to place / design ideas for what was detected.
  suggestions: Suggestion[];
};

const AREA_PROMPTS: Record<AreaKey, string> = {
  room: 'Focus on the overall room: wall treatments/designs, where furniture or wall decor should sit, and keeping walkways open.',
  table: 'Focus on the table surface: what objects belong on it, balanced and easy to reach.',
  bathroom: 'Focus on the bathroom: moisture-safe items, and keeping the sink, mirror, and daily-use paths clear.',
  kitchen: 'Focus on the kitchen counter/cabinets: keep prep space open, place tools near the action zone.',
};

// Read a local image file (file:// path from takePhoto) into base64 + media type.
// React Native's fetch can read file:// URIs into a Blob; FileReader gives base64.
async function fileToBase64(
  filePath: string,
): Promise<{ data: string; mediaType: string }> {
  const uri = filePath.startsWith('file://') ? filePath : `file://${filePath}`;
  const response = await fetch(uri);
  const blob = await response.blob();
  const mediaType = blob.type && blob.type !== '' ? blob.type : 'image/jpeg';

  const dataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('File read failed'));
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });

  // dataUrl looks like "data:image/jpeg;base64,XXXX" — strip the prefix.
  const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  return { data: base64, mediaType };
}

function safeParseAnalysis(text: string): SceneAnalysis | null {
  // The model is asked for JSON, but be defensive about stray prose/fences.
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    const suggestions: Suggestion[] = Array.isArray(parsed.suggestions)
      ? parsed.suggestions
          .map((s: { label?: unknown; note?: unknown }) => ({
            label: typeof s.label === 'string' ? s.label : '',
            note: typeof s.note === 'string' ? s.note : '',
          }))
          .filter((s: Suggestion) => s.label.length > 0)
      : [];

    return {
      detected: typeof parsed.detected === 'string' ? parsed.detected : 'Scene',
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      suggestions,
    };
  } catch {
    return null;
  }
}

export async function analyzeFrame(
  filePath: string,
  area: AreaKey,
): Promise<SceneAnalysis> {
  if (!hasApiKey()) {
    throw new Error(
      'No Anthropic API key set. Add one in src/config/aiConfig.ts to enable AI analysis.',
    );
  }

  const { data, mediaType } = await fileToBase64(filePath);

  const prompt =
    `You are an interior-design AR assistant. Look at this photo of the user's real space. ` +
    `${AREA_PROMPTS[area]} ` +
    `Tell the user what you actually see and suggest 3-5 specific things that would suit THIS space ` +
    `(real items to place, or design/finish ideas for what is shown — e.g. wall designs if a wall is shown). ` +
    `Base everything on the actual photo, not generic advice. ` +
    `Respond ONLY with JSON of this exact shape: ` +
    `{"detected": "<short label of what is in frame>", "summary": "<one or two sentences about the space>", ` +
    `"suggestions": [{"label": "<short item/idea name>", "note": "<one-line reason it fits this space>"}]}`;

  const response = await fetch(aiConfig.apiUrl, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': aiConfig.apiKey,
      'anthropic-version': '2023-06-01',
      // Required for direct browser/app-origin calls to the Anthropic API.
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: aiConfig.model,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data },
            },
            { type: 'text', text: prompt },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Claude API error ${response.status}. ${detail.slice(0, 200)}`,
    );
  }

  const json = await response.json();
  const textBlock = Array.isArray(json.content)
    ? json.content.find((b: { type?: string }) => b.type === 'text')
    : null;
  const text: string = textBlock?.text ?? '';

  const analysis = safeParseAnalysis(text);
  if (!analysis) {
    throw new Error('Could not read the AI response. Try again.');
  }
  return analysis;
}
