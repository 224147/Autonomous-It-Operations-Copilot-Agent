import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Sparkles,
  FileText,
  Activity,
  Layers,
  GitBranch,
  Cpu,
  Zap,
  ArrowRight,
  Paperclip,
  Play,
  PlusCircle,
  MessageSquarePlus,
  ArrowUpRight,
} from 'lucide-react';

import {
  templates,
  iconFor,
} from '../../investigations/data/templates';

function Home() {
  const nav = useNavigate();
  const [issue, setIssue] = useState('');

  return (
    <>
      <section className="hero">
        <div>
          <small className="eyebrow">
            <Sparkles size={14} /> AI-POWERED TROUBLESHOOTING
          </small>

          <h1>
            Welcome to<br />
            <em>AI Troubleshooting Copilot</em>
          </h1>

          <p>
            Analyze logs, metrics, traces and other evidence to find
            probable root causes and get actionable recommendations
            for any application, service or process.
          </p>

          <div className="actions">
            <button className="primary" onClick={() => nav('/new')}>
              <PlusCircle /> New investigation
            </button>

            <button className="secondary" onClick={() => nav('/chat')}>
              <MessageSquarePlus /> Start with chat
            </button>
          </div>
        </div>

        <div className="heroart">
          <div className="orb">
            <Sparkles size={48} />
          </div>

          <div className="bubble b1">
            <FileText /> Logs analyzed <b>1,284</b>
          </div>

          <div className="bubble b2">
            <Activity /> Signal correlation <b>Active</b>
          </div>
        </div>
      </section>

      <div className="process">
        {[
          { i: Layers, t: 'Analyze', d: 'Collect relevant evidence' },
          { i: GitBranch, t: 'Correlate', d: 'Connect signals and events' },
          { i: Cpu, t: 'Diagnose', d: 'Find probable root cause' },
          { i: Zap, t: 'Recommend', d: 'Review and validate fixes' },
        ].map((x) => {
          const Icon = x.i;

          return (
            <div key={x.t}>
              <Icon />
              <span>
                <b>{x.t}</b>
                <small>{x.d}</small>
              </span>
            </div>
          );
        })}
      </div>

      <section className="panel quick">
        <div className="center">
          <Sparkles />
          <h2>What can I help you troubleshoot?</h2>
          <p>
            Describe the issue in your own words, or provide evidence
            to begin.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            nav('/chat', { state: { message: issue } });
          }}
        >
          <input
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder='e.g. "My service is running slowly and CPU usage is high..."'
          />

          <button
            type="button"
            className="iconbtn"
            onClick={() => nav('/new')}
          >
            <Paperclip />
          </button>

          <button className="primary">
            <Play /> Start
          </button>
        </form>

        <div className="quicklinks">
          <button onClick={() => nav('/new')}>
            ＋ Structured investigation
          </button>

          <button onClick={() => nav('/templates')}>
            Browse templates →
          </button>
        </div>
      </section>

      <div className="sectionrow">
        <div>
          <h2>Start with a common issue</h2>
          <p>Choose a scenario to prefill an investigation.</p>
        </div>

        <button
          className="linkbtn"
          onClick={() => nav('/templates')}
        >
          View all templates <ArrowRight />
        </button>
      </div>

      <div className="examples">
        {templates.slice(0, 4).map((t) => {
          const Icon = iconFor(t.icon);

          return (
            <button
              key={t.title}
              onClick={() => nav('/new', { state: { template: t } })}
            >
              <span className="exampleicon">
                <Icon />
              </span>

              <b>{t.title}</b>

              <ArrowUpRight />
            </button>
          );
        })}
      </div>
    </>
  );
}

export default Home;