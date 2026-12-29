import React, { useMemo, useRef, useState } from 'react';
import { Lesson } from '../types';
import { parseLessonsJson } from '../utils/jsonImport';
import { IconClose, IconUpload } from './Icons';

interface PasteJsonModalProps {
  existingLessons: Lesson[];
  initialText?: string;
  skipDuplicatesDefault: boolean;
  onSkipDuplicatesPreferenceChange: (value: boolean) => void;
  onCommitImport: (lessonsToImport: Lesson[], mode: 'merge' | 'replace') => void;
  onClose: () => void;
}

const SAMPLE_PLACEHOLDER = `[
  {
    "text": "Small daily improvements compound into major results over time.",
    "source": "Atomic Habits - James Clear",
    "category": "Habits",
    "tags": ["habits", "consistency", "growth"],
    "notes": "Chapter 1: Improving by 1% daily builds momentum.",
    "favorite": false
  }
]`;

export const PasteJsonModal: React.FC<PasteJsonModalProps> = ({
  existingLessons,
  initialText = '',
  skipDuplicatesDefault,
  onSkipDuplicatesPreferenceChange,
  onCommitImport,
  onClose,
}) => {
  const [rawText, setRawText] = useState(initialText);
  const [skipDuplicates, setSkipDuplicates] = useState(skipDuplicatesDefault);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const preview = useMemo(() => {
    if (!rawText.trim()) return null;
    // When replacing the whole library, check duplicates only inside the incoming batch
    const reference = mode === 'replace' ? [] : existingLessons;
    return parseLessonsJson(rawText, reference);
  }, [rawText, existingLessons, mode]);

  const lessonsReadyToCommit = useMemo(() => {
    if (!preview || !preview.ok) return [];
    if (!skipDuplicates) return preview.valid;
    return preview.valid.filter((_, index) => !preview.duplicateIds.has(index));
  }, [preview, skipDuplicates]);

  const handleSkipToggle = (checked: boolean) => {
    setSkipDuplicates(checked);
    onSkipDuplicatesPreferenceChange(checked);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFileError(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
      } else {
        setFileError('Could not read the selected file as text.');
      }
    };
    reader.onerror = () => {
      setFileError('Could not read the selected file. Try pasting the JSON directly.');
    };
    reader.readAsText(file);
  };

  const handleCommit = () => {
    if (!preview || !preview.ok || lessonsReadyToCommit.length === 0) return;
    onCommitImport(lessonsReadyToCommit, mode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-overlay"
      style={{ backgroundColor: 'var(--overlay)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-json-title"
    >
      <div
        className="animate-modal w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border-strong)',
          color: 'var(--ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <h2
              id="paste-json-title"
              className="font-editorial text-xl font-normal"
              style={{ color: 'var(--ink)' }}
            >
              Paste JSON Importer
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              Accepts arrays, single objects, or markdown code fences. Common alias keys are mapped
              automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-2 cursor-pointer transition-colors shrink-0 min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
            style={{ color: 'var(--ink-muted)' }}
          >
            <IconClose size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="json-import-textarea" className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
              JSON Input
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.txt,application/json,text/plain"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <IconUpload size={13} />
                <span>Load .json file</span>
              </button>
              {rawText && (
                <button
                  type="button"
                  onClick={() => {
                    setRawText('');
                    setFileError(null);
                  }}
                  className="text-xs cursor-pointer hover:underline underline-offset-2 px-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <textarea
            id="json-import-textarea"
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              setFileError(null);
            }}
            placeholder={SAMPLE_PLACEHOLDER}
            spellCheck={false}
            rows={10}
            className="font-code w-full rounded-lg border p-3.5 text-xs sm:text-[13px] leading-relaxed resize-y min-h-[200px]"
            style={{
              backgroundColor: 'var(--surface-sunken)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          />

          {fileError && (
            <p className="text-xs" style={{ color: 'var(--danger)' }}>
              {fileError}
            </p>
          )}

          {/* Import options */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-1"
          >
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: 'var(--ink-secondary)' }}>
              <input
                type="checkbox"
                checked={skipDuplicates}
                onChange={(e) => handleSkipToggle(e.target.checked)}
                className="accent-[var(--accent)] w-4 h-4 cursor-pointer"
              />
              <span>Skip duplicates (case-insensitive text match)</span>
            </label>

            <div
              role="group"
              aria-label="Import mode"
              className="inline-flex items-center rounded-md border p-0.5"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <button
                type="button"
                onClick={() => setMode('merge')}
                aria-pressed={mode === 'merge'}
                className="rounded-[5px] px-3 py-1 text-xs cursor-pointer transition-colors"
                style={{
                  backgroundColor: mode === 'merge' ? 'var(--bg)' : 'transparent',
                  color: mode === 'merge' ? 'var(--ink)' : 'var(--ink-muted)',
                  border: mode === 'merge' ? '1px solid var(--border-strong)' : '1px solid transparent',
                }}
              >
                Merge with library
              </button>
              <button
                type="button"
                onClick={() => setMode('replace')}
                aria-pressed={mode === 'replace'}
                className="rounded-[5px] px-3 py-1 text-xs cursor-pointer transition-colors"
                style={{
                  backgroundColor: mode === 'replace' ? 'var(--danger-soft)' : 'transparent',
                  color: mode === 'replace' ? 'var(--danger)' : 'var(--ink-muted)',
                  border: mode === 'replace' ? '1px solid var(--danger)' : '1px solid transparent',
                }}
              >
                Replace library
              </button>
            </div>
          </div>

          {/* Live preview */}
          {preview && (
            <div
              className="rounded-lg border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: preview.ok ? 'var(--border)' : 'var(--danger)',
              }}
            >
              {preview.cleanedNotice && (
                <p className="text-xs" style={{ color: 'var(--accent)' }}>
                  {preview.cleanedNotice}
                </p>
              )}

              {!preview.ok ? (
                <div className="space-y-1.5">
                  <p className="text-sm font-medium" style={{ color: 'var(--danger)' }}>
                    Unable to import yet
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {preview.error}
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-[13px] tabular-nums">
                    <span style={{ color: 'var(--ink)' }}>
                      <strong>{lessonsReadyToCommit.length}</strong> ready to import
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {preview.valid.length} valid
                    </span>
                    {preview.duplicateCount > 0 && (
                      <>
                        <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
                        <span style={{ color: 'var(--accent)' }}>
                          {preview.duplicateCount}{' '}
                          {preview.duplicateCount === 1 ? 'duplicate' : 'duplicates'}{' '}
                          {skipDuplicates ? 'skipped' : 'included'}
                        </span>
                      </>
                    )}
                    {preview.skipped.length > 0 && (
                      <>
                        <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>·</span>
                        <span style={{ color: 'var(--danger)' }}>
                          {preview.skipped.length} invalid skipped
                        </span>
                      </>
                    )}
                  </div>

                  {/* Preview sample */}
                  {lessonsReadyToCommit.length > 0 && (
                    <div
                      className="border-t pt-3 space-y-2 max-h-44 overflow-y-auto"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      {lessonsReadyToCommit.slice(0, 5).map((item, idx) => (
                        <div key={`${item.id}-${idx}`} className="text-xs space-y-0.5">
                          <p className="font-editorial text-[13px] leading-snug" style={{ color: 'var(--ink)' }}>
                            {item.text}
                          </p>
                          <p style={{ color: 'var(--ink-muted)' }}>
                            {item.source} · {item.category}
                            {item.tags.length > 0 ? ` · ${item.tags.map((t) => `#${t}`).join(' ')}` : ''}
                          </p>
                        </div>
                      ))}
                      {lessonsReadyToCommit.length > 5 && (
                        <p className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          + {lessonsReadyToCommit.length - 5} more lessons
                        </p>
                      )}
                    </div>
                  )}

                  {/* Skipped items detail */}
                  {preview.skipped.length > 0 && (
                    <div
                      className="border-t pt-3 space-y-1.5"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <p className="text-xs font-medium" style={{ color: 'var(--danger)' }}>
                        Skipped entries
                      </p>
                      {preview.skipped.slice(0, 5).map((skip) => (
                        <p key={skip.index} className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
                          Item {skip.index}: {skip.reason}{' '}
                          <span className="font-code opacity-80">{skip.preview}</span>
                        </p>
                      ))}
                      {preview.skipped.length > 5 && (
                        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                          + {preview.skipped.length - 5} more skipped entries
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {mode === 'replace'
              ? 'This will replace your current library with the imported lessons.'
              : 'New lessons will be merged into your existing library.'}
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border px-3.5 py-2 text-xs sm:text-[13px] cursor-pointer transition-colors"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
                backgroundColor: 'transparent',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCommit}
              disabled={!preview || !preview.ok || lessonsReadyToCommit.length === 0}
              className="rounded-md px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: mode === 'replace' ? 'var(--danger)' : 'var(--accent)',
                color: mode === 'replace' ? 'var(--danger-ink)' : 'var(--accent-ink)',
              }}
            >
              {mode === 'replace'
                ? `Replace with ${lessonsReadyToCommit.length}`
                : `Import ${lessonsReadyToCommit.length} ${lessonsReadyToCommit.length === 1 ? 'lesson' : 'lessons'}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
