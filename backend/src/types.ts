export type TripPlanSection = {
  title: string;
  items: string[];
};

export type TripPlanResponse = {
  summary: string;
  sections: TripPlanSection[];
  tips: string[];
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};
