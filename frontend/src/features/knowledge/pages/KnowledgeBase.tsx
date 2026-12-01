
import { useState, type ChangeEvent } from 'react';

import {
  BookOpen,
  FileText,
} from 'lucide-react';

import PageHeader from '../../../components/common/PageHeader';

type KnowledgeDocument = {
  id: number;
  name: string;
};

const knowledgeStatistics = [
  { label: 'Technical documentation', value: '08' },
  { label: 'Troubleshooting guides', value: '12' },
  { label: 'Runbooks', value: '06' },
  { label: 'Historical incidents', value: '14' },
];

function KnowledgeBase() {
  const [docs, setDocs] = useState<KnowledgeDocument[]>([
    { id: 1, name: 'Application architecture guide' },
    { id: 2, name: 'Database connection troubleshooting' },
    { id: 3, name: 'Service recovery runbook' },
    { id: 4, name: 'Previous payment service incident' },
  ]);

  const handleFileUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    const newDocuments = selectedFiles.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
    }));

    setDocs((previousDocuments) => [
      ...previousDocuments,
      ...newDocuments,
    ]);

    // Allow selecting the same file again later
    event.target.value = '';
  };

  return (
    <>
      <PageHeader
        eyebrow="RESOURCES"
        title="Knowledge Base"
        desc="Manage technical knowledge that can help investigations find better answers."
      />

      {/* Knowledge base introduction */}
      <section className="panel kbintro">
        <BookOpen />

        <div>
          <h2>Give the assistant useful context</h2>

          <p>
            Add architecture documents, troubleshooting guides,
            runbooks and confirmed incident resolutions.
            Relevant content can be retrieved during an investigation.
          </p>
        </div>

        <label className="primary">
          ＋ Add documents

          <input
            hidden
            type="file"
            multiple
            onChange={handleFileUpload}
          />
        </label>
      </section>

      {/* Knowledge statistics */}
      <div className="stats">
        {knowledgeStatistics.map((item) => (
          <div className="panel" key={item.label}>
            <small>{item.label}</small>
            <b>{item.value}</b>
          </div>
        ))}
      </div>

      {/* Document list */}
      <section className="panel pad">
        <h2>Knowledge documents</h2>

        {docs.map((document) => (
          <div className="docrow" key={document.id}>
            <FileText />

            <div>
              <b>{document.name}</b>
              <small>Reference document · Demo content</small>
            </div>

            <span className="pill resolved">
              Available
            </span>
          </div>
        ))}

        {docs.length === 0 && (
          <div className="empty">
            <BookOpen />
            <b>No documents available</b>
            <small>Add documents to build your knowledge base.</small>
          </div>
        )}
      </section>

      <p className="footnote">
        Prototype: document selection is local only.
        Backend storage, parsing, indexing and retrieval are
        not connected yet.
      </p>
    </>
  );
}

export default KnowledgeBase;
