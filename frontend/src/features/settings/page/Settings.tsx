
import { useState } from "react";
import { Settings as SettingsIcon, ShieldCheck, Save } from "lucide-react";
import PageHeader from "../../../components/common/PageHeader";

function Settings() {
  const [section, setSection] = useState("General");

  const items = [
    "General",
    "Data Sources",
    "AI Configuration",
    "Agent Configuration",
    "Notifications",
    "Approval Policies",
    "Users & Access",
  ];

  return (
    <>
      <PageHeader
        eyebrow="PREFERENCES"
        title="Settings"
        desc="Configure the workspace, connected services and investigation behaviour."
      />

      <div className="settings">
        <nav className="panel settingsnav">
          {items.map((x) => (
            <button
              key={x}
              className={section === x ? "chosen" : ""}
              onClick={() => setSection(x)}
            >
              <SettingsIcon />
              {x}
            </button>
          ))}
        </nav>

        <section className="panel pad">
          <h2>{section}</h2>

          <p className="muted">
            Configure {section.toLowerCase()} for this workspace.
          </p>

          {section === "General" ? (
            <>
              <label>Workspace name</label>
              <input defaultValue="TroubleshootAI Workspace" />

              <label>Timezone</label>
              <select>
                <option>India Standard Time (UTC+05:30)</option>
                <option>UTC</option>
              </select>

              <label>Appearance</label>
              <select>
                <option>Light</option>
                <option>Dark</option>
                <option>System default</option>
              </select>
            </>
          ) : (
            <div className="empty">
              <ShieldCheck />
              <b>{section} configuration</b>
              <small>
                This section will connect to backend configuration APIs.
                Sensitive credentials must be stored securely on the server.
              </small>
            </div>
          )}

          <div className="right">
            <button className="primary">
              <Save />
              Save changes
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

export default Settings;
