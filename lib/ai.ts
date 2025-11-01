import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface SummaryResponse {
  keyPoints: string[]
  summary: string
}

export async function generateSummary(content: string): Promise<SummaryResponse> {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that creates concise, actionable summaries. Return your response as a JSON object with 'keyPoints' (array of strings) and 'summary' (string) fields."
        },
        {
          role: "user",
          content: `Please summarize the following content and provide the key points:\n\n${content}`
        }
      ],
      temperature: 0.3,
      max_tokens: 500,
      response_format: { type: "json_object" }
    })

    const response = completion.choices[0]?.message?.content
    if (!response) {
      throw new Error('No response from OpenAI')
    }

    const parsed = JSON.parse(response) as SummaryResponse

    // Validate the response structure
    if (!Array.isArray(parsed.keyPoints) || typeof parsed.summary !== 'string') {
      throw new Error('Invalid response format from OpenAI')
    }

    return parsed
  } catch (error) {
    console.error('Error generating summary:', error)
    throw new Error('Failed to generate summary')
  }
}

export async function extractUrlContent(url: string): Promise<string> {
  try {
    // For now, return a placeholder that would need actual URL extraction implementation
    // In a production environment, you'd use a service like URL2Text or implement web scraping
    return `Content from ${url} - URL extraction not implemented yet`
  } catch (error) {
    console.error('Error extracting URL content:', error)
    throw new Error('Failed to extract URL content')
  }
}