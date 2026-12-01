import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createInvestigation } from "../../../services/investigationService";
import {
  UploadCloud,
  FileText,
  Trash2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import PageHeader from "../../../components/common/PageHeader";

type InvestigationTemplate = {
  icon: string;
  title: string;
  desc: string;
  category: string;
};

type InvestigationFormState = {
  title: string;
  service: string;
  desc: string;
  range: string;
  files: string[];
};

type NavigationState = {
  template?: InvestigationTemplate;
};
function NewInvestigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState = location.state as NavigationState | null;

  const selectedTemplate = navigationState?.template;

  const [title, setTitle] = useState(
    selectedTemplate ? `${selectedTemplate.title} investigation` : "",
  );

  const [service, setService] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentChanges, setRecentChanges] = useState("");
  const [desc, setDesc] = useState(selectedTemplate?.desc ?? "");
  const [range, setRange] = useState("Last 30 minutes");
  const [files, setFiles] = useState<File[]>([]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    setFiles((previousFiles) => [...previousFiles, ...selectedFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((previousFiles) =>
      previousFiles.filter((_, fileIndex) => fileIndex !== index),
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await createInvestigation({
        source: "form",
        title,
        service,
        description: desc,
        time_range: range,
        recent_changes: recentChanges,
      });

      navigate(`/investigations/${result.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the investigation.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="New investigation"
        desc="Provide the details and evidence available. You can add more context later."
      />

      <div className="formgrid">
        <form className="panel form" onSubmit={handleSubmit}>
          <h3>
            <span>01</span> Problem details
          </h3>

          <label>Investigation title *</label>
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Payment service performance issue"
          />

          <label>Service / application *</label>
          <input
            required
            value={service}
            onChange={(event) => setService(event.target.value)}
            placeholder="Enter service or application name"
          />

          <label>Describe the problem *</label>
          <textarea
            required
            rows={4}
            value={desc}
            onChange={(event) => setDesc(event.target.value)}
            placeholder="What happened? What symptoms are you seeing?"
          />

          <hr />

          <h3>
            <span>02</span> Time window
          </h3>

          <label>When did the issue occur?</label>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value)}
          >
            {[
              "Last 15 minutes",
              "Last 30 minutes",
              "Last 1 hour",
              "Last 6 hours",
              "Last 24 hours",
            ].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <hr />

          <h3>
            <span>03</span> Add evidence <small>Optional</small>
          </h3>

          <label className="drop">
            <UploadCloud />
            <b>Drop files here or browse</b>
            <small>Logs, metrics, traces and supported text files</small>

            <input type="file" multiple onChange={handleFileChange} />
          </label>

          {files.map((file, index) => (
            <div className="file" key={`${file.name}-${index}`}>
              <FileText />
              {file.name}

              <button type="button" onClick={() => removeFile(index)}>
                <Trash2 />
              </button>
            </div>
          ))}

          <hr />

          <h3>
            <span>04</span> Recent changes <small>Optional</small>
          </h3>

          <textarea
            rows={2}
            value={recentChanges}
            onChange={(event) => setRecentChanges(event.target.value)}
            placeholder="e.g. A new build was deployed around 30 minutes ago."
          />
          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}

          <div className="formactions">
            <button
              type="button"
              className="secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>

            <button className="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating investigation..." : "Start analysis"}
              {!isSubmitting && <ArrowRight />}
            </button>
          </div>
        </form>

        <aside className="panel help">
          <Sparkles />

          <h3>What happens next?</h3>

          <ol>
            <li>Evidence is prepared and filtered.</li>
            <li>Specialist agents investigate available signals.</li>
            <li>Findings are correlated to identify probable causes.</li>
            <li>Recommended actions are presented for review.</li>
          </ol>

          <p>
            Only provide files and paths you are authorized to access. This
            prototype does not yet send files to a backend.
          </p>
        </aside>
      </div>
    </>
  );
}

export default NewInvestigation;
