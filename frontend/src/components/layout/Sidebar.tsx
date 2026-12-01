import {NavLink} from "react-router-dom";
import {
  Activity,
  House,
  MessageSquarePlus,
  PlusCircle,
  ClipboardList,
  BookOpen,
  LayoutGrid,
  Settings as SettingsIcon,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

function Sidebar() {
    return (
         <aside className="sidebar">
        <div className="brand">
          <div className="brandmark">
            <Activity />
          </div>
          <div>
            <b>TroubleshootAI</b>
            <small>Copilot</small>
          </div>
        </div>
        <label>WORKSPACE</label>
        <nav>
          <NavLink to="/" end>
            <House />
            Home
          </NavLink>
          <NavLink to="/chat">
            <MessageSquarePlus />
            Chat Assistant
          </NavLink>
          <NavLink to="/new">
            <PlusCircle />
            New Investigation
          </NavLink>
          <NavLink to="/investigations">
            <ClipboardList />
            Investigations
          </NavLink>
        </nav>
        <label>RESOURCES</label>
        <nav>
          <NavLink to="/knowledge">
            <BookOpen />
            Knowledge Base
          </NavLink>
          <NavLink to="/templates">
            <LayoutGrid />
            Templates
          </NavLink>
        </nav>
        <div className="sidebottom">
          <NavLink to="/settings">
            <SettingsIcon />
            Settings
          </NavLink>
          <div className="tip">
            <Sparkles />
            <b>Multi-agent analysis</b>
            <p>
              Correlate logs, metrics and traces to understand the root cause.
            </p>
          </div>
          <div className="profile">
            <div className="avatar">RR</div>
            <div>
              <b>Workspace user</b>
              <small>Personal workspace</small>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>
    );
}

export default Sidebar;