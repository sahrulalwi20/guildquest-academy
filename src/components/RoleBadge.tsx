import { RPG_ROLES, type RPGRole } from "@/context/GameDataContext";

export default function RoleBadge({ role, size = "sm" }: { role: RPGRole; size?: "sm" | "xs" }) {
  const info = RPG_ROLES.find((r) => r.value === role) || RPG_ROLES[2];
  const cls = size === "xs" ? "text-[10px] px-1.5 py-0.5 gap-0.5" : "text-xs px-2 py-0.5 gap-1";
  return (
    <span
      className={`inline-flex items-center rounded-full font-bold whitespace-nowrap ${cls}`}
      style={{ background: `${info.color}18`, border: `1.5px solid ${info.color}55`, color: info.color }}
    >
      {info.icon} {info.label}
    </span>
  );
}
