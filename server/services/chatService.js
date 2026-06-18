const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

function cleanMessage(message) {
  const role = message?.role === 'assistant' ? 'assistant' : 'user';
  const content = String(message?.content || '').trim().slice(0, 3000);
  return content ? { role, content } : null;
}

function buildStudyContext({ user, profile, subjects, tasks, prediction }) {
  const safeProfile = profile || {};
  const safeSubjects = Array.isArray(subjects) ? subjects.slice(0, 8) : [];
  const safeTasks = Array.isArray(tasks) ? tasks.slice(0, 12) : [];

  return [
    `Student name: ${user?.name || 'Student'}`,
    `Target score: ${safeProfile.Target_Score ?? user?.profile?.Target_Score ?? 'not set'}`,
    `Previous score: ${safeProfile.Previous_Scores ?? user?.profile?.Previous_Scores ?? 'not set'}`,
    `Study hours per week: ${safeProfile.Hours_Studied ?? user?.profile?.Hours_Studied ?? 'not set'}`,
    `Attendance: ${safeProfile.Attendance ?? user?.profile?.Attendance ?? 'not set'}%`,
    `Sleep hours: ${safeProfile.Sleep_Hours ?? user?.profile?.Sleep_Hours ?? 'not set'}`,
    `Focus score: ${safeProfile.Focus_Score ?? user?.profile?.Focus_Score ?? 'not set'}`,
    `Subjects: ${safeSubjects.length ? safeSubjects.map((s) => `${s.name || 'Subject'} weakness ${s.weakness ?? 'N/A'} exam ${s.examDate || 'N/A'}`).join('; ') : 'none saved yet'}`,
    `Tasks: ${safeTasks.length ? safeTasks.map((t) => `${t.done ? '[done]' : '[pending]'} ${t.title || 'Task'} (${t.subject || 'General'}, priority ${t.priority || 'Medium'}, due ${t.due || 'N/A'})`).join('; ') : 'none saved yet'}`,
    `Latest predicted score: ${prediction?.predicted_score ?? 'not generated yet'}`
  ].join('\n');
}

async function chatWithOpenRouter({ messages, user, profile, subjects, tasks, prediction }) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    const error = new Error('OPENROUTER_API_KEY is missing in server/.env');
    error.statusCode = 500;
    throw error;
  }

  const conversation = (Array.isArray(messages) ? messages : [])
    .map(cleanMessage)
    .filter(Boolean)
    .slice(-12);

  if (!conversation.length) {
    const error = new Error('Message is required.');
    error.statusCode = 400;
    throw error;
  }

  const systemPrompt = `You are GradePath AI's study chatbot inside a student dashboard.
Help the student with study planning, exam preparation, task prioritization, revision schedules, subject weaknesses, focus habits, and assignment guidance.
Be practical, concise, and friendly. Use the student's saved dashboard context when useful.
Do not claim that you have changed the database unless the user explicitly used an app button that does that.
When giving a plan, prefer clear steps and short time blocks.

Dashboard context:\n${buildStudyContext({ user, profile, subjects, tasks, prediction })}`;

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || process.env.FRONTEND_URL || 'http://localhost:5173',
      'X-Title': process.env.OPENROUTER_SITE_NAME || 'GradePath AI'
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || 'google/gemma-4-31b-it:free',
      messages: [
        { role: 'system', content: systemPrompt },
        ...conversation
      ],
      temperature: Number(process.env.OPENROUTER_TEMPERATURE || 0.6),
      max_tokens: Number(process.env.OPENROUTER_MAX_TOKENS || 700)
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data?.error?.message || data?.message || `OpenRouter request failed with status ${response.status}`);
    error.statusCode = response.status;
    throw error;
  }

  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    const error = new Error('OpenRouter returned an empty response.');
    error.statusCode = 502;
    throw error;
  }

  return {
    reply,
    model: data?.model || process.env.OPENROUTER_MODEL || 'openrouter',
    usage: data?.usage || null
  };
}

module.exports = { chatWithOpenRouter };
