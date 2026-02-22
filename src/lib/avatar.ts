export type Gender = "L" | "P";

export function getGenderAvatar(gender: Gender): string {
  return gender === "L" ? "🤴" : "👸";
}
