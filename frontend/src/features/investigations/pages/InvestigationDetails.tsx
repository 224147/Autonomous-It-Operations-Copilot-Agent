
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Bot,
  CheckCircle2,
  Circle,
  Activity,
} from "lucide-react";

import PageHeader from "../../../components/common/PageHeader";
import { getInvestigation } from "../../../services/investigationService";

import type {
  InvestigationDetails as InvestigationDetailsType,
} from "../types/investigation";

function InvestigationDetails() {
  const { id } = useParams<{ id: string }>();

  const [tab, setTab] = useState("Summary");

  const [investigation, setInvestigation] =
    useState<InvestigationDetailsType | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch investigation details from the backend
  useEffect(() => {
    if (!id) {
      setError("Investigation ID is missing.");
      setIsLoading(false);
      return;
    }
    const investigationId = id;

    async function fetchInvestigation() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getInvestigation(investigationId);
        setInvestigation(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load investigation."
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchInvestigation();
  }, [id]);

  // Calculate progress using actual agent statuses
  const agents = investigation?.agents ?? [];

  const completedAgents = agents.filter(
    (agent) => agent.status === "completed"
  ).length;

  const totalAgents = agents.length;

  const isComplete = investigation?.status === "completed";
  const isFailed = investigation?.status === "failed";

  const phase = isComplete
    ? 4
    : completedAgents === 0
      ? 0
      : completedAgents < 3
        ? 1
        : completedAgents < 5
          ? 2
          : 3;

  if (isLoading) {
    return <div className="panel pad">Loading investigation...</div>;
  }

  if (error || !investigation) {
    return (
      <div className="panel pad">
        <h3>Unable to load investigation</h3>
        <p>{error || "Investigation not found."}</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={"INVESTIGATION / " + investigation.id}
        title={investigation.title}
        desc={
          investigation.service +
          " · Investigation ID: " +
          investigation.id
        }
      />

      {/* Investigation progress */}
      <div className="stepper">
        {["Collect", "Analyze", "Diagnose", "Recommend", "Complete"].map(
          (step, index) => (
            <span
              key={step}
              className={
                index < phase
                  ? "done"
                  : index === phase
                    ? "current"
                    : ""
              }
            >
              {index < phase ? "✓" : index + 1}　{step}
            </span>
          )
        )}
      </div>

      <div className="twocol">
        {/* Agent activity */}
        <section className="panel pad">
          <div className="sectionrow">
            <h2>Agent activity</h2>

            <span className="ready">
              {investigation.status}
            </span>
          </div>

          {agents.length > 0 ? (
            agents.map((agent) => (
              <div className="agent" key={agent.id}>
                <span className="agenticon">
                  <Bot />
                </span>

                <div>
                  <b>{agent.name}</b>
                  <small>{agent.message || agent.status}</small>
                </div>

                {agent.status === "completed" ? (
                  <CheckCircle2 className="green" />
                ) : agent.status === "running" ? (
                  <span className="spinner" />
                ) : (
                  <Circle className="muted" />
                )}
              </div>
            ))
          ) : (
            <p className="muted">
              No agent information has been returned by the backend yet.
            </p>
          )}

          {isComplete && (
            <p className="success">
              Investigation workflow completed.
            </p>
          )}

          {isFailed && (
            <p className="warning">
              The investigation failed. Check the backend for error details.
            </p>
          )}

          <p className="muted">
            {completedAgents} of {totalAgents} agents completed.
          </p>
        </section>

        {/* Investigation activity */}
        <section className="panel pad">
          <h2>Investigation activity</h2>
          <p className="muted">Investigation status and evidence</p>

          <div className="feed">
            <i />
            <span>
              Investigation created
              <small>{investigation.created_at}</small>
            </span>
          </div>

          <hr />

          <h3>Submitted evidence</h3>
          <p className="muted">
            Evidence details are not currently included in the investigation
            response.
          </p>
        </section>
      </div>

      {/* Results and report */}
      <section className="panel pad results">
        <div className="tabs">
          {[
            "Summary",
            "Evidence",
            "Logs",
            "Metrics",
            "Traces",
            "Recommendations",
          ].map((item) => (
            <button
              key={item}
              className={tab === item ? "sel" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {!isComplete ? (
          <div className="empty">
            <Activity />
            <b>
              {isFailed
                ? "Investigation failed"
                : "Investigation in progress"}
            </b>
            <small>
              {isFailed
                ? "The investigation did not complete successfully."
                : "The report will be available when the investigation is completed."}
            </small>
          </div>
        ) : (
          <div className="empty">
            <Activity />
            <b>
              {tab} report is not connected yet
            </b>
            <small>
              The investigation has completed, but the backend report data
              for this section has not been integrated into the frontend yet.
            </small>
          </div>
        )}
      </section>

      <div className="right">
        <button className="secondary" disabled>
          Save for later
        </button>

        {isComplete && (
          <span className="ready">Completed</span>
        )}
      </div>
    </>
  );
}

export default InvestigationDetails;
