// src/config.ts
// IMPORTANT: Replace the API key below with your own and do NOT commit a real key to source control.
// You can create a file named `src/config.local.ts` and import it instead, or use env tooling.

export const API_PROVIDER: 'openai' | 'hf' = 'hf'; // 'openai' or 'hf' (Hugging Face)
export const API_KEY = '<REPLACE_WITH_YOUR_API_KEY>';
// If using the Hugging Face inference API you may want to set a preferred model here.
export const HF_MODEL = 'bigscience/bloom';
// Notes:
// - To use OpenAI: set API_PROVIDER = 'openai' and obtain an API key from https://platform.openai.com/
// - To use Hugging Face: set API_PROVIDER = 'hf' and obtain a token from https://huggingface.co/settings/tokens
