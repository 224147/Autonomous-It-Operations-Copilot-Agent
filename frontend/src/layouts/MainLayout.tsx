import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
function MainLayout() {
    return (
        <div className="shell">
            <Sidebar />
            <main>
                <Topbar />
                <div className="content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
export default MainLayout;