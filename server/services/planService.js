function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function num(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function scoreBand(score) {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Strong';
  if (score >= 55) return 'Improving';
  return 'Needs Focus';
}

function jsFallbackPrediction(profile) {
  const hours = num(profile.Hours_Studied, 18);
  const attendance = num(profile.Attendance, 75);
  const sleep = num(profile.Sleep_Hours, 6.5);
  const previous = num(profile.Previous_Scores, 60);
  const focus = num(profile.Focus_Score, 65);
  const assignments = num(profile.Assignment_Completion, 70);
  const motivation = profile.Motivation_Level || 'Medium';
  const internet = profile.Internet_Access || 'Yes';

  const sleepScore = clamp(100 - Math.abs(7.5 - sleep) * 10, 0, 100);
  const motivationBoost = motivation === 'High' ? 4 : motivation === 'Medium' ? 1 : -4;
  const internetBoost = internet === 'Yes' ? 1.5 : -2;

  return Math.round(clamp(
    previous * 0.38 +
    attendance * 0.18 +
    clamp(hours * 2.1, 0, 100) * 0.18 +
    sleepScore * 0.08 +
    focus * 0.10 +
    assignments * 0.08 +
    motivationBoost + internetBoost,
    25,
    98
  ) * 10) / 10;
}

function normalizeProfile(profile = {}) {
  return {
    ...profile,
    Hours_Studied: clamp(num(profile.Hours_Studied, 22), 0, 84),
    Attendance: clamp(num(profile.Attendance, 86), 0, 100),
    Sleep_Hours: clamp(num(profile.Sleep_Hours, 7), 3, 10),
    Previous_Scores: clamp(num(profile.Previous_Scores, 68), 0, 100),
    Target_Score: clamp(num(profile.Target_Score, 85), 0, 100),
    Focus_Score: clamp(num(profile.Focus_Score, 72), 0, 100),
    Assignment_Completion: clamp(num(profile.Assignment_Completion, 76), 0, 100),
    Motivation_Level: ['Low', 'Medium', 'High'].includes(profile.Motivation_Level)
      ? profile.Motivation_Level
      : 'Medium',
    Internet_Access: profile.Internet_Access === 'No' ? 'No' : 'Yes'
  };
}

function buildInsights(profile, score, predictionSource) {
  const insights = [];
  const hours = num(profile.Hours_Studied, 18);
  const attendance = num(profile.Attendance, 75);
  const sleep = num(profile.Sleep_Hours, 6.5);
  const assignments = num(profile.Assignment_Completion, 70);
  const focus = num(profile.Focus_Score, 65);

  insights.push(`Prediction source: ${predictionSource}.`);
  if (hours < 18) insights.push('Increase weekly study time slowly: add 30-40 minutes on weekdays before adding long sessions.');
  else insights.push('Your weekly study time is healthy. Keep difficult subjects inside your highest focus hours.');
  if (attendance < 80) insights.push('Attendance is pulling the prediction down. Add class-notes review after every missed topic.');
  if (sleep < 6.5) insights.push('Sleep is low. A stable 7-8 hour sleep window can improve memory and focus.');
  if (assignments < 75) insights.push('Assignments need stronger tracking. Break each assignment into research, draft, final check, and submit.');
  if (focus < 70) insights.push('Use 25-minute focus blocks with 5-minute breaks to improve consistency.');
  if (score < 65) insights.push('Start with weak-topic repair before full syllabus revision. Your fastest improvement will come from basics.');

  return insights.slice(0, 6);
}

function daysUntil(dateString) {
  if (!dateString) return 30;
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) return 30;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(1, Math.ceil((target - today) / (1000 * 60 * 60 * 24)));
}

function generatePlan(body) {
  const subjects = Array.isArray(body.subjects) && body.subjects.length
    ? body.subjects
    : [
        { name: 'Mathematics', weakness: 85, examDate: '' },
        { name: 'Science', weakness: 70, examDate: '' },
        { name: 'English', weakness: 45, examDate: '' },
        { name: 'Social Studies', weakness: 55, examDate: '' }
      ];

  const weighted = [...subjects].map((s) => {
    const urgency = Math.max(0, 40 - daysUntil(s.examDate));
    return { ...s, priorityScore: num(s.weakness, 50) + urgency };
  }).sort((a, b) => b.priorityScore - a.priorityScore);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return days.map((day, index) => {
    const primary = weighted[index % weighted.length];
    const secondary = weighted[(index + 1) % weighted.length];
    const third = weighted[(index + 2) % weighted.length];
    return {
      day,
      blocks: [
        { time: '06:30 - 07:00', title: `Quick recall: ${primary.name}`, subject: primary.name, type: 'Revision' },
        { time: '17:00 - 18:00', title: `Weak topic repair: ${primary.name}`, subject: primary.name, type: 'Deep Work' },
        { time: '18:15 - 18:45', title: `Practice questions: ${secondary.name}`, subject: secondary.name, type: 'Practice' },
        { time: '21:00 - 21:20', title: `Flashcards + tomorrow setup: ${third.name}`, subject: third.name, type: 'Recall' }
      ]
    };
  });
}

module.exports = {
  clamp,
  num,
  normalizeProfile,
  scoreBand,
  jsFallbackPrediction,
  buildInsights,
  generatePlan
};
