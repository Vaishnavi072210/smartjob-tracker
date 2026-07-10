const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

async function generateCoverLetter(jobDescription, resumeText, tone = 'professional') {
  const prompt = `Write a ${tone} cover letter for this job application.

Job Description:
${jobDescription}

Candidate's Resume:
${resumeText}

Write a concise, compelling cover letter (3-4 paragraphs) tailored to this specific role. Do not include placeholder brackets like [Your Name] - write it as a complete draft.`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

async function generateInterviewQuestions(jobDescription, role) {
  const prompt = `Based on this job description for a "${role}" position, generate a list of 8 likely interview questions: 5 behavioral questions and 3 role-specific/technical questions.

Job Description:
${jobDescription}

Format as a numbered list, no extra commentary.`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

async function analyzeResume(resumeText, jobDescription) {
  const prompt = `Analyze how well this resume matches the job description. Provide:
1. A brief overall match assessment (strong/moderate/weak fit)
2. 3-4 key strengths that align with the role
3. 3-4 gaps or missing keywords compared to the job description
4. 2-3 specific suggestions to improve the resume for this role

Resume:
${resumeText}

Job Description:
${jobDescription}

Keep the response organized under clear headings.`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

module.exports = { generateCoverLetter, generateInterviewQuestions, analyzeResume };