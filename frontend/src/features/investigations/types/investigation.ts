
export type InvestigationSource = "form" | "chat";

export type InvestigationStatus =
  | "draft"
  | "queued"
  | "running"
  | "awaiting_input"
  | "completed"
  | "failed"
  | "cancelled";

export interface TimeRange {
  from: string;
  to: string;
}

export interface CreateInvestigationRequest {
  source: "form";
  title: string;
  service: string;
  description: string;
  time_range: string;
  recent_changes?: string;
}
export interface InvestigationProgress {
  completed_agents: number;
  total_agents: number;
}

export interface CreateInvestigationResponse {
  id: string;
  title: string;
  status: InvestigationStatus;
  source: InvestigationSource;
  created_at: string;
  progress: InvestigationProgress;
}

export interface InvestigationAgent {
  id: string;
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  message?: string;
  started_at?: string;
  completed_at?: string;
}

export interface InvestigationDetails {
  id: string;
  title: string;
  service: string;
  description: string;
  status: InvestigationStatus;
  source: InvestigationSource;
  created_at: string;
  agents: InvestigationAgent[];
}

export interface InvestigationEvent {
  event_id?: string;
  event:
    | "agent.started"
    | "agent.completed"
    | "agent.failed"
    | "investigation.progress"
    | "investigation.completed"
    | "investigation.failed";

  data: {
    agent_id?: string;
    agent_name?: string;
    status?: string;
    message?: string;
    completed_agents?: number;
    total_agents?: number;
  };
}

