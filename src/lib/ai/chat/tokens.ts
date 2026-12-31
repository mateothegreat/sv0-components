import { encode } from "gpt-tokenizer/encoding/o200k_base";

/**
 * Counts tokens with the o200k_base encoding (GPT-4o and later). Exact for OpenAI models and a close
 * estimate for other models. Pass it as `countTokens` to `AIChatInput`.
 */
export const countGptTokens = (text: string): number => encode(text).length;
