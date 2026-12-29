'use client';

import { useState } from 'react';
import { X, Upload, Database, FileText, SlidersHorizontal, CheckCircle2 } from 'lucide-react';

const COLLECTIONS = [
  { id: 'vu_all', label: 'All VU Documents' },
  { id: 'vu_syllabus', label: 'Syllabi & Curriculum' },
  { id: 'vu_notices', label: 'Exam & Fee Notices' },
  { id: 'vu_handbooks', label: 'Handbooks & Policies' },
];

export default function RagDrawer({
  isOpen,
  onClose,
  ragConfig,
  onChangeConfig,
  activeChunks,
  documents,
  onUploadFiles,
  isUploading,
}) {
  const [expandedIdx, setExpandedIdx] = useState(0);

  if (!isOpen) return null;

  return (
    <div className="rag-backdrop" onClick={onClose}>
      <aside className="rag-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="rag-header">
          <div className="rag-title-row">
            <Database size={18} />
            <h2>AskVU RAG Inspector</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close RAG drawer">
            <X size={18} />
          </button>
        </div>

        <section className="rag-section">
          <div className="rag-section-label">
            <SlidersHorizontal size={14} />
            <span>Retrieval Settings</span>
          </div>

          <label className="rag-field">
            <span>Knowledge Base</span>
            <select
              value={ragConfig.collection}
              onChange={(e) =>
                onChangeConfig({ ...ragConfig, collection: e.target.value })
              }
            >
              {COLLECTIONS.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.label}
                </option>
              ))}
            </select>
          </label>

          <label className="rag-field">
            <span>Top-K Chunks: <strong>{ragConfig.topK}</strong></span>
            <input
              type="range"
              min={1}
              max={10}
              value={ragConfig.topK}
              onChange={(e) =>
                onChangeConfig({ ...ragConfig, topK: Number(e.target.value) })
              }
            />
          </label>

          <label className="rag-field">
            <span>Min Similarity: <strong>{ragConfig.scoreThreshold.toFixed(2)}</strong></span>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={ragConfig.scoreThreshold}
              onChange={(e) =>
                onChangeConfig({
                  ...ragConfig,
                  scoreThreshold: Number(e.target.value),
                })
              }
            />
          </label>
        </section>

        <section className="rag-section">
          <div className="rag-section-label">
            <Upload size={14} />
            <span>Ingest VU Documents</span>
          </div>

          <label className="rag-upload-box">
            <input
              type="file"
              accept=".pdf,.txt,.md,.docx"
              multiple
              hidden
              disabled={isUploading}
              onChange={(e) => {
                if (e.target.files?.length) {
                  onUploadFiles(Array.from(e.target.files));
                  e.target.value = '';
                }
              }}
            />
            <Upload size={18} />
            <span>{isUploading ? 'Indexing documents...' : 'Upload PDF, TXT, MD, or DOCX'}</span>
          </label>

          {documents.length > 0 && (
            <ul className="rag-doc-list">
              {documents.map((doc) => (
                <li key={doc.id} className="rag-doc-item">
                  <CheckCircle2 size={14} />
                  <span>{doc.name}</span>
                  <small>{doc.chunks ?? 'ready'}</small>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rag-section rag-chunks-section">
          <div className="rag-section-label">
            <FileText size={14} />
            <span>Retrieved Context ({activeChunks.length})</span>
          </div>

          {activeChunks.length === 0 ? (
            <p className="rag-empty">Ask a question to inspect retrieved chunks and scores.</p>
          ) : (
            <div className="rag-chunks-list">
              {activeChunks.map((chunk, idx) => (
                <div key={chunk.id || idx} className="rag-chunk-card">
                  <button
                    className="rag-chunk-header"
                    onClick={() => setExpandedIdx(expandedIdx === idx ? -1 : idx)}
                  >
                    <span className="rag-chunk-source">
                      {chunk.source} {chunk.page ? `· p.${chunk.page}` : ''}
                    </span>
                    <span className="rag-chunk-score">
                      {typeof chunk.score === 'number'
                        ? `${Math.round(chunk.score * 100)}%`
                        : 'match'}
                    </span>
                  </button>
                  {expandedIdx === idx && (
                    <p className="rag-chunk-text">{chunk.text}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}