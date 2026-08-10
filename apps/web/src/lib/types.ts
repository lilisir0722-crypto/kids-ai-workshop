export type PracticeSlots = {
  who: string;
  where: string;
  doing: string;
  detail: string;
};

export type StoryPage = {
  title: string;
  body: string;
  mood?: string;
  art?: string;
};

export type StoryComparison = {
  vague_prompt: string;
  vague_output: string;
  specific_prompt: string;
  specific_output: string;
};

export type TailLength = "short" | "medium" | "long";
export type BodyShape = "slim" | "round" | "plump";
export type FinSize = "small" | "medium" | "large";
export type TailShape = "triangle" | "fan" | "crescent" | "forked" | "ribbon";
export type Crest = "none" | "horn" | "whiskers" | "antenna" | "fringe";
export type EyeSize = "small" | "medium" | "big";
export type Dorsal = "none" | "small" | "tall";
export type Belly = "plain" | "stripe" | "freckles" | "heart";
export type Skin = "solid" | "soft" | "shiny";

export type CreatureAppearance = {
  species: string;
  body_color: string;
  fin_color: string;
  glow_color?: string;
  pattern: string;
  accessory: string;
  motion: string;
  size: number;
  speed: number;
  sparkle?: boolean;
  tail_length?: TailLength;
  body_shape?: BodyShape;
  fin_size?: FinSize;
  tail_shape?: TailShape;
  crest?: Crest;
  eye_size?: EyeSize;
  dorsal?: Dorsal;
  belly?: Belly;
  skin?: Skin;
  /** Continuous morphs (prefer over enum scales when present). */
  aspect?: number;
  girth?: number;
  tail_span?: number;
  fin_span?: number;
  name: string;
  visual_cues?: string[];
  pick_reason?: string;
};

export type CreatureComparison = {
  vague_prompt: string;
  vague_output: string;
  vague_appearance: CreatureAppearance;
  specific_prompt: string;
  specific_output: string;
};

export type CreatureGenerateResult = {
  appearance: CreatureAppearance;
  clarity_score: number;
  clarity_reasons?: string[];
  comparison: CreatureComparison;
  prompt_text: string;
  gen_source?: string;
};

export type PondCreature = {
  id: string;
  name: string;
  owner_name: string;
  child_id?: number;
  appearance: CreatureAppearance;
  clarity_score: number;
  clarity_reasons?: string[];
  prompt_text: string;
  pick_reason?: string;
  lesson_id: string;
  is_seed: boolean;
  created_at: string;
};

export type PondResponse = {
  shared: boolean;
  total: number;
  shown?: number;
  top?: number;
  child_id?: number | null;
  creatures: PondCreature[];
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
    reflect?: {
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
