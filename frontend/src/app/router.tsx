
import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import Home from "../features/home/page/Home";
import Chat from "../features/chat/pages/Chat";

import NewInvestigation from "../features/investigations/pages/NewInvestigation";
import InvestigationsList from "../features/investigations/pages/InvestigationsList";
import InvestigationDetails from "../features/investigations/pages/InvestigationDetails";
import Templates from "../features/investigations/pages/Templates";

import KnowledgeBase from "../features/knowledge/pages/KnowledgeBase";
import Settings from "../features/settings/page/Settings";

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/new" element={<NewInvestigation />} />

        <Route path="/investigations" element={<InvestigationsList />} />
        <Route path="/investigations/:id" element={<InvestigationDetails />} />

        <Route path="/knowledge" element={<KnowledgeBase />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/settings" element={<Settings />} />

        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
