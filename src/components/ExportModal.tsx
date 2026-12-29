import React, { useRef, useState } from 'react';
import { Lesson } from '../types';
import { formatBackupFilename, serializeLessonsForExport } from '../utils/storage';
import { IconCheck, IconClose, IconCopy, IconDownload, IconUpload } from './Icons';

interface ExportModalProps {
  allLessons: Lesson[];
  filteredLessons: Lesson[];
  isFiltered: boolean;
  hasStarterLessons: boolean;
  onImportFileText: (text: string) => void;
  onToggleStarterLessons: () => void;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  allLessons,
  filteredLessons,
  isFiltered,
  hasStarterLessons,
  onImportFileText,
  onToggleStarterLessons,
  onClose,
}) => {
  const [scope, setScope] = useState<'all' | 'filtered'>(isFiltered ? 'filtered' : 'all');
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedLessons = scope === 'filtered' ? filteredLessons : allLessons;
  const serialized = serializeLessonsForExport(selectedLessons);

  const handleDownload = () => {
    const filename = formatBackupFilename();
    const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded ${filename}`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(serialized);
      setCopied(true);
      setStatusMessage('Copied JSON to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMessage('Clipboard access was blocked. Use Download JSON instead.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportFileText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-overlay"
      style={{ backgroundColor: 'var(--overlay)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div
        className="animate-modal w-full max-w-lg rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border-strong)',
          color: 'var(--ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <h2 id="export-modal-title" className="font-editorial text-xl font-normal">
            Import & Export Backup
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-2 cursor-pointer transition-colors min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
            style={{ color: 'var(--ink-muted)' }}
          >
            <IconClose size={18} />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 space-y-5">
          {/* Import from file */}
          <div className="space-y-2">
            <h3 className="text-xs font-medium uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              Import
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Open a backup <code className="font-code">.json</code> file in the tolerant preview
              importer to merge or replace your library.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.txt,application/json,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs sm:text-[13px] cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <IconUpload size={15} />
              <span>Import from .json file</span>
            </button>
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border)' }} />

          {/* Export */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
              Export JSON
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setScope('all')}
                aria-pressed={scope === 'all'}
                className="rounded-md border px-3 py-1.5 text-xs tabular-nums cursor-pointer transition-colors"
                style={{
                  backgroundColor: scope === 'all' ? 'var(--accent-soft)' : 'var(--surface)',
                  borderColor: scope === 'all' ? 'var(--accent)' : 'var(--border)',
                  color: scope === 'all' ? 'var(--accent)' : 'var(--ink-secondary)',
                }}
              >
                Full library ({allLessons.length})
              </button>
              <button
                type="button"
                onClick={() => setScope('filtered')}
                disabled={!isFiltered}
                aria-pressed={scope === 'filtered'}
                className="rounded-md border px-3 py-1.5 text-xs tabular-nums cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: scope === 'filtered' ? 'var(--accent-soft)' : 'var(--surface)',
                  borderColor: scope === 'filtered' ? 'var(--accent)' : 'var(--border)',
                  color: scope === 'filtered' ? 'var(--accent)' : 'var(--ink-secondary)',
                }}
              >
                Current view ({filteredLessons.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={selectedLessons.length === 0}
                className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                <IconDownload size={15} />
                <span>Download JSON</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={selectedLessons.length === 0}
                className="inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs sm:text-[13px] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                <span>{copied ? 'Copied' : 'Copy JSON'}</span>
              </button>
            </div>

            {statusMessage && (
              <p className="text-xs" style={{ color: 'var(--accent)' }}>
                {statusMessage}
              </p>
            )}
          </div>

          <div className="border-t pt-4 flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Starter deck
            </span>
            <button
              type="button"
              onClick={onToggleStarterLessons}
              className="text-xs cursor-pointer hover:underline underline-offset-4"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {hasStarterLessons ? 'Clear starter lessons' : 'Load 6 starter lessons'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
