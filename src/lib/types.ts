// Types for Decision Ark

export type WorkMethod =
  | 'first-principles'
  | 'five-step'
  | 'time-cost'
  | 'team-diagnosis'
  | 'product-thinking'
  | 'rapid-validation';

export interface WorkMethodConfig {
  id: WorkMethod;
  name: string;
  description: string;
  enabled: boolean;
}

export interface InsightCard {
  id: string;
  content: string;
  method: WorkMethod;
  createdAt: string;
  relatedQuestion?: string;
}

export interface PlanItem {
  id: string;
  content: string;
  deadline?: string;
  verified: boolean;
  status: 'pending' | 'in-progress' | 'done';
}

export interface Plan {
  id: string;
  title: string;
  items: PlanItem[];
  createdAt: string;
  relatedInsights: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  method?: WorkMethod;
  createdAt: string;
}

export interface QuickEntryQuestion {
  question: string;
  options: {
    label: string;
    method: WorkMethod;
  }[];
}
