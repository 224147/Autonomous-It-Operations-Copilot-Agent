import { Bell } from 'lucide-react';
function Topbar() {
  return (
     <header>
              <span>
                TroubleshootAI <i>/</i> Copilot
              </span>
              <div>
                <Bell />
                <div className="avatar">RR</div>
              </div>
            </header>
  );
}
export default Topbar;