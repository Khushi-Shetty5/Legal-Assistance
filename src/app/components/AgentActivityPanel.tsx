import type { AgentActivity } from "../types/domain";

interface AgentActivityPanelProps {
  activity: AgentActivity[];
  /** Slim bar for dashboard footer so main UI keeps height */
  compact?: boolean;
}

export function AgentActivityPanel({ activity, compact }: AgentActivityPanelProps) {
  return (
    <div className={`bg-white border border-slate-200 rounded-xl ${compact ? "p-2" : "p-4"}`}>
      <h3 className={`font-semibold text-slate-900 ${compact ? "text-xs mb-1" : "text-sm mb-3"}`}>Agent Activity</h3>
      {activity.length === 0 ? (
        <p className="text-xs text-slate-500">No activity yet. Upload a document to start.</p>
      ) : (
        <div className={`space-y-1 overflow-y-auto ${compact ? "max-h-24" : "max-h-64"}`}>
          {activity.slice(0, 25).map((item, idx) => (
            <div key={`${item.timestamp}-${idx}`} className="text-xs border border-slate-200 rounded-md p-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-800">{item.action}</span>
                <span
                  className={`px-2 py-0.5 rounded ${
                    item.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : item.status === "failed"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <p className="text-slate-600 mt-1">{item.detail}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
