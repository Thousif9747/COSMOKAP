import { create } from 'zustand';

export const useSurvey = create((set, get) => ({
  sessionId: localStorage.getItem('session_id') || null,
  questions: [],
  index: parseInt(localStorage.getItem('q_index') || '0', 10),
  answers: JSON.parse(localStorage.getItem('q_answers') || '{}'),
  direction: 1,
  setSession: (sessionId) => {
    localStorage.setItem('session_id', sessionId);
    set({ sessionId });
  },
  setQuestions: (questions) => set({ questions }),
  setIndex: (index, direction = 1) => {
    localStorage.setItem('q_index', String(index));
    set({ index, direction });
  },
  setAnswer: (qid, value) => {
    const answers = { ...get().answers, [qid]: value };
    localStorage.setItem('q_answers', JSON.stringify(answers));
    set({ answers });
  },
  reset: () => {
    localStorage.removeItem('session_id');
    localStorage.removeItem('q_index');
    localStorage.removeItem('q_answers');
    set({ sessionId: null, index: 0, answers: {}, questions: [] });
  },
}));
