// Configuration for the Claude vision integration used by the AR screen.
//
// ⚠️ Development only. Pasting an API key here ships it inside the app bundle,
// which is NOT safe for a production / app-store build — anyone can extract it.
// Before shipping, move this behind your own backend (the app calls your server,
// your server holds the key and calls Claude). See ANALYZE_FRAME in
// ../services/ai/visionAnalyzer.ts for where the call is made.

export const aiConfig = {
  // Paste your Anthropic API key here for local testing.
  apiKey: 'PASTE_YOUR_ANTHROPIC_API_KEY_HERE',

  // Latest, most capable vision-capable model.
  model: 'claude-opus-4-8',

  // Anthropic Messages API endpoint.
  apiUrl: 'https://api.anthropic.com/v1/messages',
} as const;

export function hasApiKey() {
  return (
    typeof aiConfig.apiKey === 'string' &&
    aiConfig.apiKey.length > 0 &&
    aiConfig.apiKey !== 'PASTE_YOUR_ANTHROPIC_API_KEY_HERE'
  );
}
