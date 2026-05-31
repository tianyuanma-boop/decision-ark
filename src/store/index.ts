import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WorkMethod, InsightCard, Plan, ChatMessage, WorkMethodConfig } from '@/lib/types';
import { WORK_METHODS } from '@/lib/methods';

interface AppState {
  // Work method configuration
  workMethods: WorkMethodConfig[];
  toggleWorkMethod: (id: WorkMethod) => void;

  // Insights
  insights: InsightCard[];
  addInsight: (content: string, method: WorkMethod, relatedQuestion?: string) => void;
  removeInsight: (id: string) => void;

  // Plans
  plans: Plan[];
  addPlan: (title: string, relatedInsights: string[]) => void;
  updatePlanStatus: (planId: string, itemId: string, status: 'pending' | 'in-progress' | 'done') => void;

  // Current chat
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id' | 'createdAt'>) => void;
  clearMessages: () => void;

  // Triage state
  triageStep: number;
  triageAnswers: string[];
  setTriageStep: (step: number) => void;
  addTriageAnswer: (answer: string) => void;
  resetTriage: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // Work methods - default all enabled
      workMethods: WORK_METHODS,
      toggleWorkMethod: (id) =>
        set((state) => ({
          workMethods: state.workMethods.map((m) =>
            m.id === id ? { ...m, enabled: !m.enabled } : m
          ),
        })),

      // Insights
      insights: [],
      addInsight: (content, method, relatedQuestion) =>
        set((state) => ({
          insights: [
            {
              id: Date.now().toString(),
              content,
              method,
              relatedQuestion,
              createdAt: new Date().toISOString(),
            },
            ...state.insights,
          ],
        })),
      removeInsight: (id) =>
        set((state) => ({
          insights: state.insights.filter((i) => i.id !== id),
        })),

      // Plans
      plans: [],
      addPlan: (title, relatedInsights) =>
        set((state) => ({
          plans: [
            {
              id: Date.now().toString(),
              title,
              items: [],
              createdAt: new Date().toISOString(),
              relatedInsights,
            },
            ...state.plans,
          ],
        })),
      updatePlanStatus: (planId, itemId, status) =>
        set((state) => ({
          plans: state.plans.map((p) =>
            p.id === planId
              ? {
                  ...p,
                  items: p.items.map((i) =>
                    i.id === itemId ? { ...i, status } : i
                  ),
                }
              : p
          ),
        })),

      // Chat messages
      messages: [],
      addMessage: (message) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              ...message,
              id: Date.now().toString(),
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      clearMessages: () => set({ messages: [] }),

      // Triage
      triageStep: 0,
      triageAnswers: [],
      setTriageStep: (step) => set({ triageStep: step }),
      addTriageAnswer: (answer) =>
        set((state) => ({ triageAnswers: [...state.triageAnswers, answer] })),
      resetTriage: () => set({ triageStep: 0, triageAnswers: [] }),
    }),
    {
      name: 'decision-ark-storage',
    }
  )
);
