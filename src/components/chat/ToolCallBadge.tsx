"use client";

import { Loader2 } from "lucide-react";

interface ToolCallBadgeProps {
  toolName: string;
  args: Record<string, any>;
  state: string;
}

export function getToolCallLabel(
  toolName: string,
  args: Record<string, any>
): string {
  const fileName = args.path ? args.path.split("/").pop() || args.path : "";
  const suffix = fileName ? ` ${fileName}` : "";

  if (toolName === "str_replace_editor") {
    switch (args.command) {
      case "create":
        return `Creating${suffix}`;
      case "str_replace":
        return `Editing${suffix}`;
      case "insert":
        return `Editing${suffix}`;
      case "view":
        return `Viewing${suffix}`;
      case "undo_edit":
        return `Undoing edit${suffix}`;
      default:
        return "Editing file";
    }
  }

  if (toolName === "file_manager") {
    switch (args.command) {
      case "rename":
        return `Renaming${suffix}`;
      case "delete":
        return `Deleting${suffix}`;
      default:
        return "Managing file";
    }
  }

  return toolName;
}

export function ToolCallBadge({ toolName, args, state }: ToolCallBadgeProps) {
  const label = getToolCallLabel(toolName, args);
  const isDone = state === "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
