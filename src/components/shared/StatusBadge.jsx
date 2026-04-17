import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const variants = {
  ok: "bg-[#143d29] text-[#7dffb0] border border-[#2a6b4a]",
  expiring: "bg-[#3d3014] text-[#ffd27d] border border-[#6b5a2a]",
  verify_error: "bg-[#3d3014] text-[#ffd27d] border border-[#6b5a2a]",
  missing_token: "bg-[#3d1414] text-[#ff9d9d] border border-[#6b2a2a]",
  invalid: "bg-[#3d1414] text-[#ff9d9d] border border-[#6b2a2a]",
  expired: "bg-[#3d1414] text-[#ff9d9d] border border-[#6b2a2a]",
};

export function StatusBadge({ status }) {
  const cls = variants[status] || "bg-[#1a2038] text-muted-foreground border border-border";
  return (
    <Badge className={cn("text-[11px] font-semibold rounded-full px-2 py-0.5", cls)}>
      {String(status || "unknown").replace(/_/g, " ")}
    </Badge>
  );
}
