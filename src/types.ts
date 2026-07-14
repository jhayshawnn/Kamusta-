export interface SurveyQuestion {
  id: string;
  text: string;
  category: 'stress' | 'fatigue' | 'safety' | 'morale' | 'support';
  type: 'rating' | 'boolean' | 'text';
  minLabel?: string;
  maxLabel?: string;
}

export interface SurveyResponse {
  id: string;
  timestamp: string; // ISO String
  role: string;
  department: string;
  experienceYears: string;
  project?: string; // Target project site name/ID
  answers: Record<string, number | boolean | string>;
}

export interface ProjectSite {
  id: string;
  name: string;
  totalEmployees: number;
}

export interface ProjectSiteStats extends ProjectSite {
  participatedCount: number; // calculated from current month's responses
  percentage: number; // calculated percentage
}

export interface CategoryScore {
  category: string;
  score: number; // 1-5 scale or custom
  count: number;
}

export interface AggregateStats {
  totalResponses: number;
  byCategory: Record<string, number>; // average scores out of 5
  byRole: Record<string, { count: number; stressAvg: number; fatigueAvg: number }>;
  byDepartment: Record<string, { count: number; stressAvg: number; fatigueAvg: number }>;
  recentComments: { text: string; category?: string; sentiment?: string; timestamp: string }[];
  weeklyTrend: {
    week: string;
    stress: number;
    fatigue: number;
    safety: number;
    morale: number;
    responses: number;
  }[];
}

export interface ManagementInsight {
  id: string;
  timestamp: string;
  summary: string;
  overallSentiment: 'Positive' | 'Neutral' | 'Negative' | 'Concerning';
  criticalIssues: string[];
  recommendations: {
    title: string;
    description: string;
    priority: 'High' | 'Medium' | 'Low';
    category: string;
  }[];
}

export interface WellBeingResource {
  id: string;
  title: string;
  category: 'safety' | 'burnout' | 'mental-health' | 'peer-support' | 'physical-wellbeing';
  description: string;
  icon: string;
  duration?: string;
  actionText: string;
  content: string; // Markdown or detailed text
}
