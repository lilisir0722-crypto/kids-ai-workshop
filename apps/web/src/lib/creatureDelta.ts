import type { CreatureAppearance } from "@/lib/types";

const PATTERN_LABEL: Record<string, string> = {
  spots: "斑点",
  stripes: "条纹",
  glow: "发光",
  scales: "鳞片",
  dots: "小点点",
};

const ACCESSORY_LABEL: Record<string, string> = {
  none: "没有装饰",
  crown: "小皇冠",
  shell: "贝壳",
  bubble: "泡泡",
  lantern: "小灯",
  star: "小星星",
  pearl: "珍珠",
  coral: "小珊瑚",
};

const MOTION_LABEL: Record<string, string> = {
  drift: "慢慢漂",
  zigzag: "折线游",
  circle: "转圈",
  dash: "冲得快",
};

const TAIL_LABEL: Record<string, string> = {
  short: "短尾巴",
  medium: "普通尾巴",
  long: "长长的尾巴",
};

const TAIL_SHAPE_LABEL: Record<string, string> = {
  triangle: "三角尾",
  fan: "扇形尾",
  crescent: "月牙尾",
  forked: "分叉尾",
  ribbon: "飘带尾",
};

const BODY_LABEL: Record<string, string> = {
  slim: "瘦一点",
  round: "圆圆的",
  plump: "胖乎乎",
};

const FIN_LABEL: Record<string, string> = {
  small: "小鳍",
  medium: "普通鳍",
  large: "大大的鳍",
};

const CREST_LABEL: Record<string, string> = {
  none: "没有头饰",
  horn: "小角",
  whiskers: "胡须",
  antenna: "触角灯",
  fringe: "额毛",
};

const EYE_LABEL: Record<string, string> = {
  small: "小眼睛",
  medium: "普通眼睛",
  big: "大眼睛",
};

const DORSAL_LABEL: Record<string, string> = {
  none: "没有背鳍",
  small: "小小背鳍",
  tall: "高高的背鳍",
};

const BELLY_LABEL: Record<string, string> = {
  plain: "素肚皮",
  stripe: "肚皮条纹",
  freckles: "肚皮小点",
  heart: "爱心肚皮",
};

const SKIN_LABEL: Record<string, string> = {
  solid: "普通皮肤",
  soft: "半透明",
  shiny: "亮亮的",
};

const SPECIES_LABEL: Record<string, string> = {
  tidekit: "潮汐小兽",
  shellfin: "壳鳍仔",
  lantern: "提灯鱼",
  sparkray: "星灯鳐",
  bubbler: "泡泡鼓",
};

function promptSupports(prompt: string) {
  const p = prompt || "";
  return {
    color: /颜色|橙|橘|红|蓝|绿|粉|金|紫|黄|青|白|黑|灰|彩虹|金色/.test(p),
    sparkle: /闪|发光|闪亮|亮晶晶|星光/.test(p),
    pattern: /条纹|斑点|小点点|鳞片|花纹/.test(p),
    accessory: /珍珠|珊瑚|壳|泡泡|皇冠|王冠/.test(p),
    motion: /转圈|追|冲|折线|扭/.test(p),
    tail: /尾巴|尾|带鱼|鳗鱼|黄鳝|泥鳅|飘带|分叉|扇形|月牙|超长|长长/.test(p),
    body: /细长|肥美|圆滚|圆圆|胖|瘦|带鱼|鳗鱼|黄鳝|泥鳅|河豚|金鱼/.test(p),
    fin: /鳍|鳐|魔鬼鱼|蝠鲼/.test(p),
    crest: /角|胡须|触角|鬃|刘海/.test(p),
    eye: /眼睛|大眼|小眼/.test(p),
    dorsal: /背鳍|高鳍/.test(p),
    belly: /肚|爱心|雀斑/.test(p),
    skin: /半透明|透明|亮皮|反光|油亮/.test(p),
    species: /鳐|灯笼|提灯|壳|贝|水母|泡泡|金鱼|带鱼/.test(p),
  };
}

/** Kid-friendly list of what changed — only claim what the prompt supports. */
export function describeCreatureDelta(
  before: CreatureAppearance,
  after: CreatureAppearance,
  promptText = "",
): string[] {
  const s = promptSupports(promptText);
  const changes: string[] = [];

  if (s.color && before.body_color !== after.body_color) {
    changes.push("身体颜色变了（听进了你写的颜色）");
  }
  if (s.color && before.fin_color !== after.fin_color) {
    changes.push("尾巴/鳍的颜色变了");
  }
  if (s.color && (before.glow_color || "") !== (after.glow_color || "")) {
    changes.push("光的颜色也变了");
  }
  if (s.sparkle && !!before.sparkle !== !!after.sparkle) {
    changes.push(after.sparkle ? "多了闪耀的光点" : "闪耀光点消失了");
  }
  if (s.pattern && before.pattern !== after.pattern) {
    changes.push(
      `花纹从「${PATTERN_LABEL[before.pattern] ?? before.pattern}」变成「${PATTERN_LABEL[after.pattern] ?? after.pattern}」`,
    );
  }
  if (s.accessory && before.accessory !== after.accessory) {
    changes.push(
      `装饰从「${ACCESSORY_LABEL[before.accessory] ?? before.accessory}」变成「${ACCESSORY_LABEL[after.accessory] ?? after.accessory}」`,
    );
  }
  if (s.species && before.species !== after.species) {
    changes.push(
      `身形成了「${SPECIES_LABEL[after.species] ?? after.species}」`,
    );
  }
  if (s.motion && before.motion !== after.motion) {
    changes.push(
      `游法从「${MOTION_LABEL[before.motion] ?? before.motion}」变成「${MOTION_LABEL[after.motion] ?? after.motion}」`,
    );
  }
  if ((before.tail_length ?? "medium") !== (after.tail_length ?? "medium") && s.tail) {
    changes.push(
      `尾巴变成了「${TAIL_LABEL[after.tail_length ?? "medium"] ?? after.tail_length}」`,
    );
  }
  if ((before.tail_shape ?? "triangle") !== (after.tail_shape ?? "triangle") && s.tail) {
    changes.push(
      `尾形变成了「${TAIL_SHAPE_LABEL[after.tail_shape ?? "triangle"] ?? after.tail_shape}」`,
    );
  }
  if ((before.body_shape ?? "round") !== (after.body_shape ?? "round") && s.body) {
    changes.push(
      `身子变成了「${BODY_LABEL[after.body_shape ?? "round"] ?? after.body_shape}」`,
    );
  }
  if ((before.fin_size ?? "medium") !== (after.fin_size ?? "medium") && s.fin) {
    changes.push(
      `鳍变成了「${FIN_LABEL[after.fin_size ?? "medium"] ?? after.fin_size}」`,
    );
  }
  const morphDelta = (a?: number, b?: number) =>
    typeof a === "number" && typeof b === "number" && Math.abs(a - b) >= 0.12;
  if (s.body && (morphDelta(before.aspect, after.aspect) || morphDelta(before.girth, after.girth))) {
    if ((after.aspect ?? 1) > (before.aspect ?? 1) + 0.08) {
      changes.push("身子更细长了");
    } else if ((after.girth ?? 1) > (before.girth ?? 1) + 0.08) {
      changes.push("身子更圆润了");
    }
  }
  if (s.tail && morphDelta(before.tail_span, after.tail_span)) {
    changes.push(
      (after.tail_span ?? 1) > (before.tail_span ?? 1) ? "尾巴更长了" : "尾巴更短了",
    );
  }
  if (s.fin && morphDelta(before.fin_span, after.fin_span)) {
    changes.push(
      (after.fin_span ?? 1) > (before.fin_span ?? 1) ? "鳍更大了" : "鳍更小了",
    );
  }
  if (s.crest && (before.crest ?? "none") !== (after.crest ?? "none")) {
    changes.push(
      `头上变成了「${CREST_LABEL[after.crest ?? "none"] ?? after.crest}」`,
    );
  }
  if (s.eye && (before.eye_size ?? "medium") !== (after.eye_size ?? "medium")) {
    changes.push(
      `眼睛变成了「${EYE_LABEL[after.eye_size ?? "medium"] ?? after.eye_size}」`,
    );
  }
  if (s.dorsal && (before.dorsal ?? "none") !== (after.dorsal ?? "none")) {
    changes.push(
      `背鳍变成了「${DORSAL_LABEL[after.dorsal ?? "none"] ?? after.dorsal}」`,
    );
  }
  if (s.belly && (before.belly ?? "plain") !== (after.belly ?? "plain")) {
    changes.push(
      `肚皮变成了「${BELLY_LABEL[after.belly ?? "plain"] ?? after.belly}」`,
    );
  }
  if (s.skin && (before.skin ?? "solid") !== (after.skin ?? "solid")) {
    changes.push(
      `皮肤变成了「${SKIN_LABEL[after.skin ?? "solid"] ?? after.skin}」`,
    );
  }
  if (!changes.length) {
    changes.push(
      "变化很细——试试写「分叉尾巴」「细长」「大眼睛」「半透明」，或颜色/闪耀",
    );
  }
  return changes;
}

export function appearanceVisualKey(a: CreatureAppearance, detail: string): string {
  return [
    a.body_color,
    a.fin_color,
    a.glow_color ?? "",
    a.pattern,
    a.accessory,
    a.species,
    a.sparkle ? "1" : "0",
    a.size,
    a.tail_length ?? "medium",
    a.tail_shape ?? "triangle",
    a.body_shape ?? "round",
    a.fin_size ?? "medium",
    a.crest ?? "none",
    a.eye_size ?? "medium",
    a.dorsal ?? "none",
    a.belly ?? "plain",
    a.skin ?? "solid",
    a.aspect ?? "",
    a.girth ?? "",
    a.tail_span ?? "",
    a.fin_span ?? "",
    detail,
  ].join("|");
}
