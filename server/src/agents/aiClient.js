const AI_API_KEY = process.env.OPENROUTER_API;

async function generateContent(messages, response_format = null) {
    if (!AI_API_KEY) {
        throw new Error("AI_API_KEY is missing in environment variables.");
    }

    const url = "https://openrouter.ai/api/v1/chat/completions";

    const body = {
        messages: messages,
        model: "nvidia/nemotron-3.5-super-vl:free",
        temperature: 0.7,
        top_p: 1.0,
        "reasoning": { "enabled": false }
    };

    if (response_format) {
        body.response_format = response_format;
    }



    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${AI_API_KEY}`
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`AI_API_KEY Model API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();

        if (!data.choices || data.choices.length === 0 || !data.choices[0].message) {
            throw new Error("AI_API_KEY MODEL returned empty response.");
        }

        return data.choices[0].message.content;

    } catch (error) {
        console.error("Error in aiClient:", error);
        throw error;
    }
}

module.exports = { generateContent };
