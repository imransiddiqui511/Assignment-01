// src/services/aiService.ts
// Minimal AI service wrapper supporting OpenAI Chat Completions and Hugging Face Inference API.
// This file intentionally keeps logic small so you can swap or enhance providers later.

export async function getAIResponse(provider: 'openai' | 'hf', apiKey: string, input: string, opts?: { hfModel?: string }): Promise<string> {
    if (!apiKey || apiKey.startsWith('<')) {
        throw new Error('Missing API key. Please set your API key in src/config.ts');
    }

    if (provider === 'openai') {
        // OpenAI Chat Completions
        const url = 'https://api.openai.com/v1/chat/completions';
        const body = {
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: 'You are an experienced astrologer providing concise, helpful answers.' },
                { role: 'user', content: input }
            ],
            max_tokens: 500,
            temperature: 0.7
        };

        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) {
            const txt = await res.text();
            throw new Error(`OpenAI error: ${res.status} ${txt}`);
        }

        const data = await res.json();
        // Expecting choices[0].message.content
        const content = data?.choices?.[0]?.message?.content;
        return typeof content === 'string' ? content.trim() : JSON.stringify(data);
    }

    // Fallback: Hugging Face Inference API
    const model = opts?.hfModel || 'bigscience/bloom';
    const hfUrl = `https://api-inference.huggingface.co/models/${model}`;
    const hfRes = await fetch(hfUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ inputs: input }),
    });

    if (!hfRes.ok) {
        const txt = await hfRes.text();
        throw new Error(`Hugging Face error: ${hfRes.status} ${txt}`);
    }

    const hfData = await hfRes.json();
    // HF inference sometimes returns [{generated_text: '...'}] or {generated_text: '...'}
    if (Array.isArray(hfData) && hfData[0]?.generated_text) return hfData[0].generated_text.trim();
    if (hfData?.generated_text) return hfData.generated_text.trim();
    // If it's already a string
    if (typeof hfData === 'string') return hfData.trim();

    return JSON.stringify(hfData);
}
