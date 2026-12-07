const { parseStringPromise } = require("xml2js");

// Helper function to add delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));


async function searchAgent(query, maxRetries = 3) {

    console.log("searchAgent executing");

    const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=1`;

    // ArXiv API recommends adding a User-Agent header
    const headers = {
        'User-Agent': 'Research-Paper-Copilot/1.0'
    };

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            // Add delay between retries (except for first attempt)
            if (attempt > 0) {
                const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff: 2s, 4s, 8s
                console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${waitTime}ms...`);
                await delay(waitTime);
            }

            const response = await fetch(url, { headers });
            const responseText = await response.text();

            if (!response.ok) {
                // If it's a 503, we should retry
                if (response.status === 503 && attempt < maxRetries - 1) {
                    console.log(`ArXiv returned 503, will retry (attempt ${attempt + 1}/${maxRetries})`);
                    continue; // Try again
                }

                // If last retry failed, try fallback
                if (attempt === maxRetries - 1) {
                    console.log("ArXiv failed after all retries, trying fallback...");
                    return await searchWithSemanticScholar(query);
                }

                throw new Error(`ArXiv API error: ${response.status} - ${responseText}`)
            }

            const jsonData = await parseStringPromise(responseText);

            // Check if entries exist
            if (!jsonData.feed || !jsonData.feed.entry) {
                console.log("No papers found on ArXiv, trying Semantic Scholar...");
                return await searchWithSemanticScholar(query);
            }

            // Handle both single entry (object) and multiple entries (array)
            const entries = Array.isArray(jsonData.feed.entry)
                ? jsonData.feed.entry
                : [jsonData.feed.entry];

            const searchAgentAns = entries.map(e => ({
                title: e.title[0],
                summary: e.summary[0],
                author: e.author.map(a => a.name[0]),
                link: e.link[0].$.href,
                published: e.published[0],
                categories: e.category ? e.category.map(c => c.$.term) : []
            }))


            console.log("searchAgent executed with ArXiv, found", searchAgentAns.length, "papers");
            return searchAgentAns;

        } catch (error) {
            console.error(`Error in arxiv search (attempt ${attempt + 1}/${maxRetries}):`, error.message);

            // If that was the last retry, then give final error
            if (attempt === maxRetries - 1) {
                console.log("ArXiv completely failed, attempting fallback to Semantic Scholar...");
                throw new Error('ArXiv services are unavailable. Please try again later.');

            }
            // Otherwise, continue to next retry
        }
    }

}


module.exports = searchAgent;                                                                                                                                                                                                                                                        