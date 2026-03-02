// AI Service Library - Supports OpenAI, Google Gemini, and Azure OpenAI
// Set AI_PROVIDER env variable to 'openai', 'gemini', or 'azure'

export type AIProvider = 'openai' | 'gemini' | 'azure';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
  endpoint?: string; // For Azure OpenAI
  apiVersion?: string; // For Azure OpenAI
}

export interface AIWritingOptions {
  tone?: 'professional' | 'casual' | 'friendly' | 'formal' | 'persuasive' | 'witty';
  length?: 'short' | 'medium' | 'long';
  style?: 'newsletter' | 'blog' | 'email' | 'social';
}

export interface AITextAction {
  action: 'improve' | 'fix_grammar' | 'shorten' | 'expand' | 'simplify' | 'rephrase' | 'complete' | 'generate';
  text: string;
  context?: string;
  options?: AIWritingOptions;
}

interface AIResponse {
  success: boolean;
  text?: string;
  error?: string;
}

// Get AI configuration from environment
export function getAIConfig(): AIConfig | null {
  const provider = (process.env.AI_PROVIDER || 'openai') as AIProvider;

  if (provider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return null;
    return {
      provider: 'openai',
      apiKey,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    };
  }

  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return {
      provider: 'gemini',
      apiKey,
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    };
  }

  if (provider === 'azure') {
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    if (!apiKey || !endpoint) return null;
    return {
      provider: 'azure',
      apiKey,
      endpoint,
      model: process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini',
      apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-08-01-preview',
    };
  }

  return null;
}

// Build system prompt based on action and options
function buildPrompt(action: AITextAction): { system: string; user: string } {
  const { action: actionType, text, context, options } = action;

  const toneGuide = options?.tone
    ? `Use a ${options.tone} tone.`
    : 'Keep the original tone.';

  const lengthGuide = options?.length === 'short'
    ? 'Keep the output concise and brief.'
    : options?.length === 'long'
      ? 'Provide a detailed and comprehensive response.'
      : 'Use a moderate length.';

  const styleGuide = options?.style
    ? `Write in a ${options.style} style suitable for that format.`
    : '';

  const contextInfo = context
    ? `Context: This is part of a newsletter/email campaign. ${context}`
    : 'Context: This is content for a newsletter or email campaign.';

  let systemPrompt = `You are an expert writing assistant for newsletter creators. ${contextInfo}`;
  let userPrompt = '';

  switch (actionType) {
    case 'improve':
      systemPrompt += ` Your task is to improve the given text while maintaining its core meaning. ${toneGuide} ${lengthGuide} ${styleGuide}`;
      userPrompt = `Improve this text:\n\n${text}\n\nReturn only the improved text, no explanations.`;
      break;

    case 'fix_grammar':
      systemPrompt += ' Your task is to fix grammar, spelling, and punctuation errors while preserving the original meaning and style.';
      userPrompt = `Fix all grammar, spelling, and punctuation errors in this text:\n\n${text}\n\nReturn only the corrected text, no explanations.`;
      break;

    case 'shorten':
      systemPrompt += ' Your task is to make the text more concise while keeping the key message.';
      userPrompt = `Shorten this text while keeping the key message:\n\n${text}\n\nReturn only the shortened text, no explanations.`;
      break;

    case 'expand':
      systemPrompt += ` Your task is to expand the text with more details and examples. ${toneGuide}`;
      userPrompt = `Expand this text with more details and examples:\n\n${text}\n\nReturn only the expanded text, no explanations.`;
      break;

    case 'simplify':
      systemPrompt += ' Your task is to simplify the text to make it easier to understand.';
      userPrompt = `Simplify this text for easier reading:\n\n${text}\n\nReturn only the simplified text, no explanations.`;
      break;

    case 'rephrase':
      systemPrompt += ` Your task is to rephrase the text with different words while keeping the same meaning. ${toneGuide}`;
      userPrompt = `Rephrase this text using different words:\n\n${text}\n\nReturn only the rephrased text, no explanations.`;
      break;

    case 'complete':
      systemPrompt += ` Your task is to complete the given text naturally. ${toneGuide} ${lengthGuide} ${styleGuide}`;
      userPrompt = `Continue and complete this text:\n\n${text}\n\nReturn only the continuation (without repeating the original text), no explanations.`;
      break;

    case 'generate':
      systemPrompt += ` Your task is to generate content based on the given prompt. ${toneGuide} ${lengthGuide} ${styleGuide}`;
      userPrompt = `Generate content based on this prompt:\n\n${text}\n\nReturn only the generated content, no explanations.`;
      break;
  }

  return { system: systemPrompt, user: userPrompt };
}

// OpenAI API call
async function callOpenAI(config: AIConfig, prompt: { system: string; user: string }): Promise<AIResponse> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: prompt.system },
          { role: 'user', content: prompt.user },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error?.message || 'OpenAI API error' };
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim();

    if (!text) {
      return { success: false, error: 'No response from OpenAI' };
    }

    return { success: true, text };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'OpenAI request failed' };
  }
}

// Google Gemini API call
async function callGemini(config: AIConfig, prompt: { system: string; user: string }): Promise<AIResponse> {
  try {
    const model = config.model || 'gemini-1.5-flash';
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: `${prompt.system}\n\n${prompt.user}` }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2000,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error?.message || 'Gemini API error' };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!text) {
      return { success: false, error: 'No response from Gemini' };
    }

    return { success: true, text };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Gemini request failed' };
  }
}

// Azure OpenAI API call
async function callAzureOpenAI(config: AIConfig, prompt: { system: string; user: string }): Promise<AIResponse> {
  try {
    const response = await fetch(
      `${config.endpoint}/openai/deployments/${config.model}/chat/completions?api-version=${config.apiVersion}`,
      {
        method: 'POST',
        headers: {
          'api-key': config.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: prompt.system },
            { role: 'user', content: prompt.user },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error?.message || 'Azure OpenAI API error' };
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim();

    if (!text) {
      return { success: false, error: 'No response from Azure OpenAI' };
    }

    return { success: true, text };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Azure OpenAI request failed' };
  }
}

// Main AI function
export async function processAIRequest(action: AITextAction): Promise<AIResponse> {
  const config = getAIConfig();

  if (!config) {
    return {
      success: false,
      error: 'AI not configured. Set AI_PROVIDER to openai, gemini, or azure with corresponding API keys.'
    };
  }

  const prompt = buildPrompt(action);

  if (config.provider === 'openai') {
    return callOpenAI(config, prompt);
  }

  if (config.provider === 'gemini') {
    return callGemini(config, prompt);
  }

  if (config.provider === 'azure') {
    return callAzureOpenAI(config, prompt);
  }

  return { success: false, error: 'Invalid AI provider' };
}

// Helper functions for common actions
export async function improveText(text: string, options?: AIWritingOptions): Promise<AIResponse> {
  return processAIRequest({ action: 'improve', text, options });
}

export async function fixGrammar(text: string): Promise<AIResponse> {
  return processAIRequest({ action: 'fix_grammar', text });
}

export async function shortenText(text: string): Promise<AIResponse> {
  return processAIRequest({ action: 'shorten', text });
}

export async function expandText(text: string, options?: AIWritingOptions): Promise<AIResponse> {
  return processAIRequest({ action: 'expand', text, options });
}

export async function simplifyText(text: string): Promise<AIResponse> {
  return processAIRequest({ action: 'simplify', text });
}

export async function rephraseText(text: string, options?: AIWritingOptions): Promise<AIResponse> {
  return processAIRequest({ action: 'rephrase', text, options });
}

export async function completeText(text: string, options?: AIWritingOptions): Promise<AIResponse> {
  return processAIRequest({ action: 'complete', text, options });
}

export async function generateContent(prompt: string, options?: AIWritingOptions): Promise<AIResponse> {
  return processAIRequest({ action: 'generate', text: prompt, options });
}

