// frontend/src/modules/reports/views/ReportButton.tsx
"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { ReportTargetType } from "../models/report.types";
import { ReportModal } from "./ReportModal";

interface ReportButtonProps {
  targetId: number;
  targetType: ReportTargetType;
  targetTitle?: string;
  label?: string;
  className?: string;
}

export function ReportButton({
  targetId,
  targetType,
  targetTitle,
  label = "Báo cáo",
  className,
}: ReportButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Báo cáo vi phạm"
        className={
          className ??
          "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 hover:border-red-500/40 hover:text-red-400 text-xs text-zinc-400 transition cursor-pointer"
        }
      >
        <Flag className="w-3.5 h-3.5" />
        {label && <span>{label}</span>}
      </button>

      <ReportModal
        open={open}
        targetId={targetId}
        targetType={targetType}
        targetTitle={targetTitle}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
