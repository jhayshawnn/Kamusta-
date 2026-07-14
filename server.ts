import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { SurveyQuestion, SurveyResponse, AggregateStats, ManagementInsight, WellBeingResource } from './src/types';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Path to persist survey responses
const DATA_DIR = path.join(__dirname, 'data');
const RESPONSES_FILE = path.join(DATA_DIR, 'responses.json');
const INSIGHTS_FILE = path.join(DATA_DIR, 'insights.json');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to initialize Gemini SDK
let genAIClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        genAIClient = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (err) {
        console.error('Failed to initialize GoogleGenAI client:', err);
      }
    }
  }
  return genAIClient;
}

// Well-being questions tailored for Construction
const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'fatigue',
    text: 'How physically fatigued do you feel at the end of your shift?',
    category: 'fatigue',
    type: 'rating',
    minLabel: 'Energized & fresh',
    maxLabel: 'Extremely exhausted'
  },
  {
    id: 'sleep',
    text: 'How restful is your sleep and body recovery when off-duty?',
    category: 'fatigue',
    type: 'rating',
    minLabel: 'Interrupted / always tired',
    maxLabel: 'Deep & completely restful'
  },
  {
    id: 'stress',
    text: 'How would you rate your current level of stress and workload pressure?',
    category: 'stress',
    type: 'rating',
    minLabel: 'Calm & manageable',
    maxLabel: 'Overwhelmed / High Burnout'
  },
  {
    id: 'emotional',
    text: 'How often do you feel anxious, overwhelmed, or troubled during the week?',
    category: 'stress',
    type: 'rating',
    minLabel: 'Never (peaceful/focused)',
    maxLabel: 'Constantly overwhelmed'
  },
  {
    id: 'safety',
    text: 'Do you feel comfortable pausing work on-site if you notice a safety concern?',
    category: 'safety',
    type: 'rating',
    minLabel: 'No, fearful of blame',
    maxLabel: 'Yes, fully supported'
  },
  {
    id: 'morale',
    text: 'How supported do you feel by your site supervisors and team members?',
    category: 'morale',
    type: 'rating',
    minLabel: 'Isolated / unsupported',
    maxLabel: 'Highly respected & valued'
  },
  {
    id: 'belonging',
    text: 'Do you feel a strong sense of safety, team belonging, and support among your shiftmates?',
    category: 'morale',
    type: 'rating',
    minLabel: 'Completely isolated',
    maxLabel: 'Deep sense of belonging'
  },
  {
    id: 'support',
    text: 'Do you have access to enough rest facilities and hydration on-site?',
    category: 'support',
    type: 'boolean'
  },
  {
    id: 'comments',
    text: 'Is there anything specific affecting your well-being or safety on site this week? (All answers are strictly anonymous and kept confidential)',
    category: 'support',
    type: 'text'
  }
];

// Targeted construction resources
const WELLBEING_RESOURCES: WellBeingResource[] = [
  {
    id: 'breathing',
    title: 'Tactical Breathing Loop',
    category: 'burnout',
    description: 'A 5-minute interactive breathing exercise used by safety crews to calm down high adrenaline, heart rate, and acute stress.',
    icon: 'Wind',
    actionText: 'Start Exercise',
    content: 'Interactive breathing routine (Box Breathing: Inhale 4s, Hold 4s, Exhale 4s, Hold 4s) built directly into our app.'
  },
  {
    id: 'heat-fatigue',
    title: 'Beat the Heat: Hydration & Fatigue',
    category: 'physical-wellbeing',
    description: 'Essential field-safety guidelines for hot work environments, preventing heat stroke, and managing heavy physical wear.',
    icon: 'Droplets',
    duration: '3 min read',
    actionText: 'Read Guidelines',
    content: `### Beat the Heat & Physical Fatigue on Site

1. **Hydration Strategy**:
   - Drink 1 cup (250ml) of water or electrolyte formula every 15–20 minutes. Do not wait until you feel thirsty!
   - Avoid excessive caffeine and energy drinks, as they dehydrate your muscles and accelerate physical stress.

2. **Recognizing Heat Strain**:
   - **Early Signs**: Dizziness, heavy sweating, muscle cramps, headache, or mild confusion.
   - **Emergency Signs**: Hot/dry skin, high body temperature, nausea, or loss of consciousness. Call the safety foreman immediately and move the crew member to shade.

3. **Rest Intervals**:
   - Under direct high temperatures, implement 15-minute shaded rest breaks every hour.
   - Loosen tight safety gear during breaks in safe, shaded rest areas.`
  },
  {
    id: 'confidential-counseling',
    title: 'Confidential Safety counseling',
    category: 'mental-health',
    description: 'Access 24/7 complimentary, independent mental health counselors. Completely confidential, external support.',
    icon: 'PhoneCall',
    duration: 'Direct Contact',
    actionText: 'Call Counselor',
    content: `### 24/7 Confidential Helpline & Peer Support

If you are dealing with high anxiety, family stress, financial pressure, or mental health burnout, please know you are not alone. 

- **Construction Support Line**: 1800-555-SAFE (7233)
- **Mental Health & Burnout Crisis Hotline**: 988 (Dial 24/7)
- **Independent Employee Assistance Program (EAP)**: Completely confidential. No names, IDs, or logs are reported back to our company. 
- **What to expect**: You will speak directly with a licensed counselor who understands high-intensity industrial and construction environments.`
  },
  {
    id: 'peer-safety',
    title: 'On-Site Peer Support Circles',
    category: 'peer-support',
    description: 'Learn how to look out for your crew mates, spot signs of high stress, and start a supportive toolbox talk.',
    icon: 'Users',
    duration: '5 min read',
    actionText: 'Learn More',
    content: `### Peer Support: Looking Out for Your Crew mates

In our industry, we look out for each safety hazard. Mental hazards are no different. Here is how to keep an eye on your buddies:

1. **Spotting the Signs**:
   - Is a crew mate uncharacteristically quiet, easily angered, or unusually distracted on the rig?
   - Increased absenteeism, turning up late, or making uncharacteristic safety slip-ups are common signs of extreme mental exhaustion.

2. **Opening the Conversation**:
   - Use simple, humble questions: "Hey, you seem a bit exhausted lately. Everything okay on the site?"
   - Listen without giving immediate judgment. Sometimes just letting a brother or sister on site speak acts as an immense relief.

3. **Toolbox Talks**:
   - Dedicate 5 minutes of your weekly safety toolbox meeting to checking in on team morale. Acknowledge that construction stress is real, and taking care of the mind is just as important as putting on your hardhat.`
  },
  {
    id: 'hyrox',
    title: 'Hyrox Fitness Training (Active Stress Release)',
    category: 'physical-wellbeing',
    description: 'High-intensity functional fitness sessions. Great for clearing the mind, building physical resilience, and releasing built-up work stress.',
    icon: 'Activity',
    duration: 'Tuesdays & Thursdays (6:00 PM)',
    actionText: 'Join Training',
    content: `### Hyrox Functional Fitness Group

Hyrox combines running and functional strength exercises, making it one of the most effective and rewarding ways to completely sweat out stress, relieve mental fatigue, and build elite physical health.

**Weekly Session Details**:
- **Days & Time**: Every Tuesday and Thursday at 6:00 PM (right after the afternoon shift change).
- **Location**: Shaded active zone fitness area or local gym partner (free admission for all crew members).
- **What to expect**: 
  - 10-minute cardiovascular warmup.
  - A friendly, self-paced circuit involving sled pushes, rowing, wall balls, and farmers walks.
  - Guided cool-down and stretching with our fitness coordinators.

**How does this help stress?**
High-intensity exercise triggers a heavy release of endorphins (the brain's natural feel-good chemicals), actively lowering your cortisol (stress hormone) levels and helping you sleep deeply at night.`
  },
  {
    id: 'basketball',
    title: 'Kamusta Basketball League (Teambuilding)',
    category: 'peer-support',
    description: 'Join our weekly half-court and full-court basketball games. Perfect for active sweat therapy, teamwork, and building close crew mates on and off site.',
    icon: 'Users',
    duration: 'Wednesdays & Fridays (6:30 PM)',
    actionText: 'Join Game',
    content: `### Kamusta Basketball League (KBL)

Nothing builds team trust, gets the heart pumping, and releases stress quite like shooting hoops with your crew mates. Our weekly basketball sessions are open to all skill levels!

**Session Schedule**:
- **Game Nights**: Wednesdays and Fridays starting at 6:30 PM.
- **Location**: The community indoor basketball court (adjacent to Sector 4 Site Office).
- **Format**: Friendly 3v3 and 5v5 pick-up matches. No competitive pressure—just high energy and good vibes!
- **Refreshments**: Hydrating electrolytes, cool water, and post-game fresh fruit provided by the company safety budget.

**Benefits**:
- **Social Connection**: Destress by laughing and bonding with colleagues in a non-work setting.
- **Cardiovascular Health**: Releases heavy daily fatigue and stress through dynamic full-body activity.`
  },
  {
    id: 'badminton',
    title: 'Badminton Crew Matches (Reflex & Focus)',
    category: 'physical-wellbeing',
    description: 'Fast-paced, low-impact reflex matches. A highly engaging and friendly way to de-stress, build coordination, and sweat it out with your shiftmates.',
    icon: 'Flame',
    duration: 'Mondays & Saturdays (5:30 PM)',
    actionText: 'Reserve Court',
    content: `### Badminton Friendly Matches

If you prefer a sport that is highly active, builds fast reflexes, and has low physical impact on your joints, badminton is the perfect choice to unwind!

**Court Details**:
- **Days**: Mondays at 5:30 PM and Saturdays at 4:00 PM.
- **Location**: Sports Complex Hall B (company shuttle runs directly from the gate).
- **Equipments**: Rackets, shuttlecocks, and court rentals are 100% pre-paid by our welfare committee. Just bring your active shoes!
- **Participation**: Solo or doubles welcome. Beginners are actively paired with experienced players to learn.

**Why play badminton?**
The quick reaction time required in badminton acts as a 'mental reset'. You are so focused on the shuttlecock that your work stresses and worries are temporarily blocked, giving your brain a well-deserved resting period.`
  }
];

// Generate robust mock responses over the past 8 weeks
function generateMockResponses(): SurveyResponse[] {
  const responses: SurveyResponse[] = [];
  const departments = ['Field Operations', 'Safety & Compliance', 'Project Management', 'Estimation & Design', 'Equipment & Logistics'];
  const roles = ['Laborer / Tradesperson', 'Equipment Operator', 'Site Foreman / Supervisor', 'Project Engineer / Manager', 'Safety Officer'];
  const experienceOptions = ['<1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'];
  const projectsPool = [
    'Ping Yi Court HDB Project',
    'Keppel Project',
    'Headquarters',
    'Bedok South Horizon HDB Project',
    'Jurong Innovation District Site',
    'Sentosa Gateway Upgrade Project'
  ];

  const now = new Date();

  // Create 8 weeks of data
  for (let week = 0; week < 8; week++) {
    // Number of respondents per week (around 20-30 responses)
    const responsesCount = Math.floor(Math.random() * 11) + 20; 
    const weekDate = new Date(now.getTime() - week * 7 * 24 * 60 * 60 * 1000);

    for (let i = 0; i < responsesCount; i++) {
      const dept = departments[Math.floor(Math.random() * departments.length)];
      const role = roles[Math.floor(Math.random() * roles.length)];
      const exp = experienceOptions[Math.floor(Math.random() * experienceOptions.length)];
      const proj = projectsPool[Math.floor(Math.random() * projectsPool.length)];

      // Field operations and laborers might have slightly higher stress & fatigue
      const isField = dept === 'Field Operations' || role === 'Laborer / Tradesperson';
      
      // Gradually improve stress/fatigue scores over the weeks to show a trend (mocking active mitigation)
      const trendBonus = (7 - week) * 0.15; // Week 7 is earliest (worst), Week 0 is recent (best)

      const fatigueBase = isField ? 4.2 : 3.1;
      const fatigueScore = Math.min(5, Math.max(1, Math.round(fatigueBase + trendBonus + (Math.random() * 2 - 1))));

      const sleepScore = Math.min(5, Math.max(1, Math.round(6 - fatigueScore + (Math.random() * 1.5 - 0.75))));

      const stressBase = isField ? 4.0 : 3.5;
      const stressScore = Math.min(5, Math.max(1, Math.round(stressBase + trendBonus + (Math.random() * 2 - 1))));

      const emotionalScore = Math.min(5, Math.max(1, Math.round(stressScore + (Math.random() * 1.5 - 0.75))));

      const safetyBase = isField ? 3.6 : 4.2;
      const safetyScore = Math.min(5, Math.max(1, Math.round(safetyBase - (trendBonus * 0.5) + (Math.random() * 1.5 - 0.75))));

      const moraleBase = 3.5;
      const moraleScore = Math.min(5, Math.max(1, Math.round(moraleBase - (trendBonus * 0.5) + (Math.random() * 1.5 - 0.75))));

      const belongingScore = Math.min(5, Math.max(1, Math.round(moraleScore + (Math.random() * 1.2 - 0.6))));

      const supportValue = Math.random() > (0.3 + (trendBonus * 0.05));

      // Occasional comments
      let comment = '';
      if (Math.random() < 0.25) {
        const commentsPool = [
          'High heat index today makes digging brutal. We need more chilled hydration boxes.',
          'Shifts are getting too long. Extremely fatigued after 12 hours on site.',
          'Supervisors listened to my safety concern about the crane rig. Appreciated the support.',
          'Feeling a lot of pressure to meet the concrete pouring deadline. Safety gets ignored when we are behind.',
          'The peer support team toolbox session was actually really good. Good to know we can talk about stress.',
          'Very exhausted. Hard to find clean rest facilities on West Wing block.',
          'Foreman is doing their best but site stress is just through the roof right now.',
          'We need better safety gloves for heavy physical rigging operations.',
          'Thank you for keeping this survey anonymous. Truly grateful for a safe space to share.'
        ];
        comment = commentsPool[Math.floor(Math.random() * commentsPool.length)];
      }

      // Add small randomness to dates within the week
      const responseDate = new Date(weekDate.getTime() - Math.floor(Math.random() * 5) * 24 * 60 * 60 * 1000);

      responses.push({
        id: `mock-${week}-${i}`,
        timestamp: responseDate.toISOString(),
        role,
        department: dept,
        experienceYears: exp,
        project: proj,
        answers: {
          fatigue: fatigueScore,
          sleep: sleepScore,
          stress: stressScore,
          emotional: emotionalScore,
          safety: safetyScore,
          morale: moraleScore,
          belonging: belongingScore,
          support: supportValue,
          comments: comment
        }
      });
    }
  }

  return responses;
}

// Get or initialize responses
function loadResponses(): SurveyResponse[] {
  if (fs.existsSync(RESPONSES_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(RESPONSES_FILE, 'utf8'));
    } catch (err) {
      console.error('Error reading responses file, generating mock data...', err);
    }
  }
  const mock = generateMockResponses();
  fs.writeFileSync(RESPONSES_FILE, JSON.stringify(mock, null, 2));
  return mock;
}

// Save responses
function saveResponses(responses: SurveyResponse[]) {
  try {
    fs.writeFileSync(RESPONSES_FILE, JSON.stringify(responses, null, 2));
  } catch (err) {
    console.error('Error saving responses:', err);
  }
}

// Project helpers
interface ProjectSite {
  id: string;
  name: string;
  totalEmployees: number;
}

const DEFAULT_PROJECTS: ProjectSite[] = [
  { id: "proj-pingyi", name: "Ping Yi Court HDB Project", totalEmployees: 150 },
  { id: "proj-keppel", name: "Keppel Project", totalEmployees: 85 },
  { id: "proj-hq", name: "Headquarters", totalEmployees: 45 },
  { id: "proj-bedoksouth", name: "Bedok South Horizon HDB Project", totalEmployees: 120 },
  { id: "proj-jurong", name: "Jurong Innovation District Site", totalEmployees: 95 },
  { id: "proj-sentosa", name: "Sentosa Gateway Upgrade Project", totalEmployees: 60 }
];

function loadProjects(): ProjectSite[] {
  if (fs.existsSync(PROJECTS_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(PROJECTS_FILE, 'utf8'));
    } catch (err) {
      console.error('Error reading projects file:', err);
    }
  }
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(DEFAULT_PROJECTS, null, 2));
  return DEFAULT_PROJECTS;
}

function saveProjects(projects: ProjectSite[]) {
  try {
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2));
  } catch (err) {
    console.error('Error saving projects:', err);
  }
}

// Default static insights (fallback when Gemini is not configured)
const DEFAULT_INSIGHTS: ManagementInsight[] = [
  {
    id: 'default-insight',
    timestamp: new Date().toISOString(),
    summary: 'Anonymous feedback indicates high physical exhaustion in Field Operations (crew avg 4.1/5.0 fatigue) combined with heat stress. Safety trust remains high, with 88% reporting comfort in raising safety concerns, but scheduling pressure on deadlines is creating acute stress.',
    overallSentiment: 'Neutral',
    criticalIssues: [
      'High physical fatigue (average fatigue is 4.1 among tradesmen)',
      'Inadequate chilled hydration stations reported on the West Wing block',
      'Deadlines causing scheduling pressures that compromise sleep and mental recovery'
    ],
    recommendations: [
      {
        title: 'Introduce Mandatory Hydration & Rest Rotations',
        description: 'Enforce a 15-minute shaded cooling break every 90 minutes when temperatures cross 32°C. Provide specialized electrolyte supplements.',
        priority: 'High',
        category: 'Physical Well-being'
      },
      {
        title: 'Launch Toolbox Check-ins on Fatigue',
        description: 'Deliver a 5-minute safety toolbox session explaining fatigue symptoms and affirming that pausing work for extreme tiredness is supported.',
        priority: 'Medium',
        category: 'Safety Culture'
      },
      {
        title: 'Review Overtime Allocations',
        description: 'Analyze shift scheduling to ensure at least 11 consecutive hours of recovery time between field crew shifts.',
        priority: 'High',
        category: 'Burnout Support'
      },
      {
        title: 'Promote De-stressing Sports Programs',
        description: 'Promote and coordinate active team recreation, such as our weekly Hyrox training, Kamusta Basketball League, and Badminton matches to give employees an engaging, physical outlet to release heavy stress and build peer camaraderie.',
        priority: 'Medium',
        category: 'Burnout Support'
      }
    ]
  }
];

// Load Insights
function loadInsights(): ManagementInsight[] {
  if (fs.existsSync(INSIGHTS_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(INSIGHTS_FILE, 'utf8'));
    } catch (err) {
      console.error('Error reading insights file, using fallback...', err);
    }
  }
  fs.writeFileSync(INSIGHTS_FILE, JSON.stringify(DEFAULT_INSIGHTS, null, 2));
  return DEFAULT_INSIGHTS;
}

// Calculate aggregated stats from responses
function calculateStats(responses: SurveyResponse[]): AggregateStats {
  const totalResponses = responses.length;

  // Initialize accumulators
  const catSums: Record<string, { sum: number; count: number }> = {
    fatigue: { sum: 0, count: 0 },
    stress: { sum: 0, count: 0 },
    safety: { sum: 0, count: 0 },
    morale: { sum: 0, count: 0 },
  };

  const byRole: Record<string, { sumStress: number; sumFatigue: number; count: number }> = {};
  const byDepartment: Record<string, { sumStress: number; sumFatigue: number; count: number }> = {};
  const comments: AggregateStats['recentComments'] = [];

  // Group by week for trend chart
  // We bucket by the date of submission. Let's build buckets for the past 8 weeks.
  const now = new Date();
  const weekBuckets: Record<string, { stressSum: number; fatigueSum: number; safetySum: number; moraleSum: number; count: number }> = {};
  
  // Set up empty weeks
  for (let i = 7; i >= 0; i--) {
    const weekDate = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const label = `Wk -${i === 0 ? 'Current' : i}`;
    weekBuckets[label] = { stressSum: 0, fatigueSum: 0, safetySum: 0, moraleSum: 0, count: 0 };
  }

  responses.forEach(resp => {
    // Comments
    const commentText = resp.answers.comments as string;
    if (commentText && commentText.trim().length > 0) {
      // Basic sentiment detection
      let sentiment = 'Neutral';
      const textLower = commentText.toLowerCase();
      if (textLower.includes('exhausted') || textLower.includes('burnout') || textLower.includes('brutal') || textLower.includes('too long') || textLower.includes('severe')) {
        sentiment = 'Concerning';
      } else if (textLower.includes('appreciate') || textLower.includes('good') || textLower.includes('happy') || textLower.includes('thank')) {
        sentiment = 'Positive';
      }
      comments.push({
        text: commentText,
        category: commentText.toLowerCase().includes('saf') ? 'Safety' : 'Workload',
        sentiment,
        timestamp: resp.timestamp
      });
    }

    // Scores
    const fVal = Number(resp.answers.fatigue);
    const sleepVal = Number(resp.answers.sleep);
    const sVal = Number(resp.answers.stress);
    const emoVal = Number(resp.answers.emotional);
    const safVal = Number(resp.answers.safety);
    const mVal = Number(resp.answers.morale);
    const belVal = Number(resp.answers.belonging);

    // Compute averaged dimension scores
    // Fatigue: fatigue and inverse sleep (since 5 sleep means 1 fatigue-like, and 1 sleep means 5 fatigue)
    let combinedFatigue = fVal;
    if (!isNaN(fVal)) {
      const sleepFatigueEquiv = !isNaN(sleepVal) ? (6 - sleepVal) : fVal;
      combinedFatigue = (fVal + sleepFatigueEquiv) / 2;
      catSums.fatigue.sum += combinedFatigue;
      catSums.fatigue.count++;
    }

    // Stress: stress and emotional anxiety
    let combinedStress = sVal;
    if (!isNaN(sVal)) {
      combinedStress = !isNaN(emoVal) ? (sVal + emoVal) / 2 : sVal;
      catSums.stress.sum += combinedStress;
      catSums.stress.count++;
    }

    // Safety
    if (!isNaN(safVal)) {
      catSums.safety.sum += safVal;
      catSums.safety.count++;
    }

    // Morale: morale and belonging
    let combinedMorale = mVal;
    if (!isNaN(mVal)) {
      combinedMorale = !isNaN(belVal) ? (mVal + belVal) / 2 : mVal;
      catSums.morale.sum += combinedMorale;
      catSums.morale.count++;
    }

    // Grouping by Role
    if (!byRole[resp.role]) {
      byRole[resp.role] = { sumStress: 0, sumFatigue: 0, count: 0 };
    }
    if (!isNaN(sVal)) byRole[resp.role].sumStress += combinedStress;
    if (!isNaN(fVal)) byRole[resp.role].sumFatigue += combinedFatigue;
    byRole[resp.role].count++;

    // Grouping by Department
    if (!byDepartment[resp.department]) {
      byDepartment[resp.department] = { sumStress: 0, sumFatigue: 0, count: 0 };
    }
    if (!isNaN(sVal)) byDepartment[resp.department].sumStress += combinedStress;
    if (!isNaN(fVal)) byDepartment[resp.department].sumFatigue += combinedFatigue;
    byDepartment[resp.department].count++;

    // Week bucket resolution
    const respDate = new Date(resp.timestamp);
    const diffDays = Math.floor((now.getTime() - respDate.getTime()) / (1000 * 60 * 60 * 24));
    const weekIndex = Math.min(7, Math.max(0, Math.floor(diffDays / 7)));
    const bucketLabel = `Wk -${weekIndex === 0 ? 'Current' : weekIndex}`;

    if (weekBuckets[bucketLabel]) {
      if (!isNaN(sVal)) weekBuckets[bucketLabel].stressSum += combinedStress;
      if (!isNaN(fVal)) weekBuckets[bucketLabel].fatigueSum += combinedFatigue;
      if (!isNaN(safVal)) weekBuckets[bucketLabel].safetySum += safVal;
      if (!isNaN(mVal)) weekBuckets[bucketLabel].moraleSum += combinedMorale;
      weekBuckets[bucketLabel].count++;
    }
  });

  // Calculate final averages
  const byCategory: Record<string, number> = {};
  Object.keys(catSums).forEach(cat => {
    byCategory[cat] = catSums[cat].count > 0 ? Number((catSums[cat].sum / catSums[cat].count).toFixed(2)) : 3.0;
  });

  const formattedByRole: AggregateStats['byRole'] = {};
  Object.keys(byRole).forEach(role => {
    const entry = byRole[role];
    formattedByRole[role] = {
      count: entry.count,
      stressAvg: Number((entry.sumStress / entry.count).toFixed(2)),
      fatigueAvg: Number((entry.sumFatigue / entry.count).toFixed(2))
    };
  });

  const formattedByDept: AggregateStats['byDepartment'] = {};
  Object.keys(byDepartment).forEach(dept => {
    const entry = byDepartment[dept];
    formattedByDept[dept] = {
      count: entry.count,
      stressAvg: Number((entry.sumStress / entry.count).toFixed(2)),
      fatigueAvg: Number((entry.sumFatigue / entry.count).toFixed(2))
    };
  });

  // Trend mapping
  const weeklyTrend = Object.keys(weekBuckets).map(key => {
    const data = weekBuckets[key];
    return {
      week: key,
      stress: data.count > 0 ? Number((data.stressSum / data.count).toFixed(2)) : 3.0,
      fatigue: data.count > 0 ? Number((data.fatigueSum / data.count).toFixed(2)) : 3.0,
      safety: data.count > 0 ? Number((data.safetySum / data.count).toFixed(2)) : 3.0,
      morale: data.count > 0 ? Number((data.moraleSum / data.count).toFixed(2)) : 3.0,
      responses: data.count
    };
  }).reverse(); // chronological order: Wk -7 to Current

  // Sort comments by newest
  comments.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return {
    totalResponses,
    byCategory,
    byRole: formattedByRole,
    byDepartment: formattedByDept,
    recentComments: comments.slice(0, 15), // keep 15 comments
    weeklyTrend
  };
}

// Generate Insights with Gemini AI!
async function generateInsightsWithGemini(stats: AggregateStats): Promise<ManagementInsight> {
  const client = getGeminiClient();
  
  if (!client) {
    console.log('Gemini AI Client not initialized (No API Key). Using simulated intelligence builder.');
    // Return a slightly modified default insight based on stats
    const dynamicDefault = { ...DEFAULT_INSIGHTS[0] };
    dynamicDefault.id = `dyn-${Date.now()}`;
    dynamicDefault.timestamp = new Date().toISOString();
    
    // Customize stats summary
    const stressVal = stats.byCategory.stress || 3.5;
    const fatigueVal = stats.byCategory.fatigue || 3.5;
    
    dynamicDefault.summary = `Real-time anonymous pulse reports average stress at ${stressVal}/5.0 and fatigue at ${fatigueVal}/5.0 across ${stats.totalResponses} participants. Safety comfort remains steady. Field operations are experiencing the highest physical stress loading.`;
    
    if (stressVal > 3.8) {
      dynamicDefault.overallSentiment = 'Concerning';
      dynamicDefault.criticalIssues.unshift('Urgent: Aggregate stress levels have crossed the high-risk threshold (3.8+).');
    } else {
      dynamicDefault.overallSentiment = 'Neutral';
    }
    return dynamicDefault;
  }

  try {
    const prompt = `Analyze this aggregated, anonymized survey data of workers in a construction company to identify cultural sentiment, key issues, and actionable interventions. The company stress is very high. Your analysis must focus purely on organizational trends and never attempt to identify individual crew members.
    
Aggregated Stats:
- Total Submissions: ${stats.totalResponses}
- Average Scores (Scale 1-5 where high fatigue/stress is worse, high safety/morale is better):
  * Physical Fatigue: ${stats.byCategory.fatigue}
  * Work Stress: ${stats.byCategory.stress}
  * Safety Trust: ${stats.byCategory.safety}
  * Crew Morale: ${stats.byCategory.morale}

Department Breakdown (Average Stress & Fatigue):
${JSON.stringify(stats.byDepartment, null, 2)}

Role Breakdown (Average Stress & Fatigue):
${JSON.stringify(stats.byRole, null, 2)}

Recent Anonymous Comments:
${stats.recentComments.slice(0, 8).map(c => `- [${c.sentiment}] "${c.text}"`).join('\n')}

Generate your output as a strict, clean JSON object following this EXACT TypeScript schema structure (Do NOT output markdown wrappers, just the raw JSON or a clean json string):
{
  "summary": "High-level summary of the wellness pulse and safety status (2-3 sentences)",
  "overallSentiment": "Positive" | "Neutral" | "Negative" | "Concerning",
  "criticalIssues": ["A bullet list of 3-4 critical physical, psychological, or environmental safety bottlenecks on site"],
  "recommendations": [
    {
      "title": "Short title of concrete intervention (e.g. Mandatory hydration hours)",
      "description": "Specific action instructions for superintendents and foremen",
      "priority": "High" | "Medium" | "Low",
      "category": "Physical Well-being" | "Safety Culture" | "Burnout Support"
    }
  ]
}`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            overallSentiment: { type: Type.STRING },
            criticalIssues: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ['title', 'description', 'priority', 'category']
              }
            }
          },
          required: ['summary', 'overallSentiment', 'criticalIssues', 'recommendations']
        }
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text);
    
    return {
      id: `gemini-${Date.now()}`,
      timestamp: new Date().toISOString(),
      summary: parsed.summary,
      overallSentiment: parsed.overallSentiment,
      criticalIssues: parsed.criticalIssues,
      recommendations: parsed.recommendations
    };
  } catch (error) {
    console.error('Error generating insights with Gemini:', error);
    // Return modified fallback
    const dynamicDefault = { ...DEFAULT_INSIGHTS[0] };
    dynamicDefault.id = `dyn-err-${Date.now()}`;
    dynamicDefault.timestamp = new Date().toISOString();
    return dynamicDefault;
  }
}

// REST API Endpoints
app.get('/api/survey-questions', (req, res) => {
  res.json(SURVEY_QUESTIONS);
});

app.get('/api/resources', (req, res) => {
  res.json(WELLBEING_RESOURCES);
});

app.get('/api/stats', (req, res) => {
  const responses = loadResponses();
  const stats = calculateStats(responses);
  res.json(stats);
});

app.get('/api/insights', (req, res) => {
  const insights = loadInsights();
  res.json(insights[0]); // Return latest insight
});

app.post('/api/generate-insights', async (req, res) => {
  const responses = loadResponses();
  const stats = calculateStats(responses);
  const newInsight = await generateInsightsWithGemini(stats);
  
  // Persist updated insight
  const current = loadInsights();
  const updated = [newInsight, ...current].slice(0, 10); // Keep last 10
  fs.writeFileSync(INSIGHTS_FILE, JSON.stringify(updated, null, 2));
  
  res.json(newInsight);
});

app.get('/api/projects', (req, res) => {
  const projects = loadProjects();
  const responses = loadResponses();

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  // Calculate participated count for each project in the current month
  const stats = projects.map(proj => {
    const participatedCount = responses.filter(resp => {
      // Check if project name matches
      const isProjectMatch = resp.project === proj.name;
      if (!isProjectMatch) return false;

      // Check if in current month
      const rDate = new Date(resp.timestamp);
      return rDate.getFullYear() === currentYear && rDate.getMonth() === currentMonth;
    }).length;

    const percentage = proj.totalEmployees > 0 
      ? Math.round((participatedCount / proj.totalEmployees) * 100) 
      : 0;

    return {
      ...proj,
      participatedCount,
      percentage
    };
  });

  res.json(stats);
});

app.post('/api/projects', (req, res) => {
  const { id, name, totalEmployees } = req.body;
  if (!name || isNaN(Number(totalEmployees))) {
    return res.status(400).json({ error: 'Project name and valid total employees are required.' });
  }

  const projects = loadProjects();
  
  if (id) {
    // Update existing
    const existingIndex = projects.findIndex(p => p.id === id);
    if (existingIndex !== -1) {
      projects[existingIndex] = {
        id,
        name,
        totalEmployees: Number(totalEmployees)
      };
    } else {
      return res.status(404).json({ error: 'Project not found.' });
    }
  } else {
    // Create new
    const newId = `proj-${Date.now()}`;
    // Ensure name is unique
    if (projects.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      return res.status(400).json({ error: 'A project site with this name already exists.' });
    }
    projects.push({
      id: newId,
      name,
      totalEmployees: Number(totalEmployees)
    });
  }

  saveProjects(projects);
  res.json({ success: true, message: 'Project site configuration saved successfully.' });
});

app.post('/api/projects/delete', (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ error: 'Project ID is required for deletion.' });
  }

  let projects = loadProjects();
  projects = projects.filter(p => p.id !== id);
  saveProjects(projects);
  res.json({ success: true, message: 'Project site configuration deleted successfully.' });
});

app.post('/api/submit-survey', (req, res) => {
  const { answers, role, department, experienceYears, project } = req.body;
  
  if (!answers || !role || !department || !experienceYears || !project) {
    return res.status(400).json({ error: 'Missing required survey response fields (including Project Site Selection)' });
  }

  const responses = loadResponses();

  const newResponse: SurveyResponse = {
    id: `submission-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    role,
    department,
    experienceYears,
    project,
    answers
  };

  responses.push(newResponse);
  saveResponses(responses);

  res.status(201).json({ success: true, message: 'Thank you! Your survey response has been successfully filed completely anonymously.' });
});

// Serve frontend build files in production or hook Vite in development
const PORT = 3000;

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Running server in DEVELOPMENT mode with Vite middleware');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    
    app.use(vite.middlewares);
    
    // Fallback index.html for spa
    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    console.log('Running server in PRODUCTION mode');
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Critical server start failure:', err);
});
