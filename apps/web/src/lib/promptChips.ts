/** Visual cue chips — only traits that read in the pond render. */

export type ChipGroup = {
  label: string;
  chips: string[];
  /** Default true: one chip per group. False = stackable decorations. */
  exclusive?: boolean;
};

export const VISUAL_CHIP_GROUPS: ChipGroup[] = [
  {
    label: "颜色",
    chips: ["橙色", "青绿", "金色"],
  },
  {
    label: "身子",
    chips: ["特别细长", "圆滚滚"],
  },
  {
    label: "尾巴",
    chips: ["超长尾巴", "飘带尾巴", "分叉尾巴"],
  },
  {
    label: "装饰",
    exclusive: false,
    chips: ["会发光", "大鳍", "大眼睛", "爱心肚皮", "半透明", "吐泡泡"],
  },
];

export const EXAMPLE_CREATURE_PROMPT =
  "叫小狐浪花，橙色身体，特别细长，超长的飘带尾巴，尾巴尖会闪一下";

/** Keep API slots shape; put the kid's free text in `detail` (drives morph). */
export function descriptionToSlots(description: string): {
  who: string;
  where: string;
  doing: string;
  detail: string;
} {
  const detail = description.trim();
  const named = detail.match(/叫\s*([^\s，,。！?]{1,10})/);
  const who = named?.[1]?.trim() || "小生物";
  return {
    who,
    where: "潮汐池",
    doing: "慢慢游",
    detail: detail || "",
  };
}

export function slotsToDescription(slots: {
  who: string;
  where: string;
  doing: string;
  detail: string;
}): string {
  const d = slots.detail.trim();
  if (d) return d;
  // Legacy four-field sessions (real place/action, not filler defaults)
  const where = slots.where.trim();
  const doing = slots.doing.trim();
  if (where && where !== "潮汐池" && doing && doing !== "慢慢游") {
    return [slots.who, where, doing].map((s) => s.trim()).filter(Boolean).join("，");
  }
  return "";
}

export function toggleChipInText(text: string, chip: string): string {
  return toggleChipInGroup(text, chip, [chip]);
}

/** Within an exclusive group, at most one chip stays selected. */
export function toggleChipInGroup(
  text: string,
  chip: string,
  groupChips: string[],
): string {
  let t = text.trim();
  const selected = t.includes(chip);

  // Remove longest first so overlapping phrases don't leave leftovers.
  const sorted = [...groupChips].sort((a, b) => b.length - a.length);
  for (const c of sorted) {
    if (t.includes(c)) {
      t = t
        .replace(c, "")
        .replace(/[，,]{2,}/g, "，")
        .replace(/^[，,\s]+|[，,\s]+$/g, "")
        .trim();
    }
  }

  if (selected) return t;
  if (!t) return chip;
  const sep = /[，,]$/.test(t) ? "" : "，";
  return `${t}${sep}${chip}`;
}
