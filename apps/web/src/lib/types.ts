export type PracticeSlots = {
  who: string;
  where: string;
  doing: string;
  detail: string;
};

export type StoryPage = {
  title: string;
  body: string;
};

export type Lesson = {
  id: string;
  order: number;
  free: boolean;
  title: string;
  knowledge_point: string;
  ip: string;
  stages: {
    teach: {
      minutes: number;
      headline: string;
      bullets: string[];
      example_bad: string;
      example_good: string;
    };
    practice: {
      prompt_hint: string;
      slots: string[];
      slot_labels: Record<string, string>;
      starter: PracticeSlots;
    };
    generate: {
      artifact: string;
      page_count: number;
      max_revisions: number;
      system_style: string;
    };
    reflect: {
      prompt: string;
      placeholder: string;
    };
  };
};

export type SessionState = {
  stage: string;
  points_earned: number;
  practice_json: string;
  reflection: string;
};
