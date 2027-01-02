import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  History,
  PenLine,
  Search,
  Shuffle,
  Trash2,
} from 'lucide-react';
import {
  CHECK_IN_OPTIONS,
  REFLECTION_PROMPTS,
  REFLECT_MAX_LENGTH,
  buildReflectionsExportText,
  createReflectionEntry,
  formatSavedTimestamp,
  pickNextPromptIndex,
  readSavedDraft,
  writeSavedDraft,
} from './gentlePauseData';

export default function ReflectTab({ currentMood, savedEntries, onSaveEntries }) {
  const [initial] = useState(() => readSavedDraft());
  const [view, setView] = useState('write');
  const [promptIndex, setPromptIndex] = useState(initial.promptIndex);
  const [note, setNote] = useState(initial.note);
  const [saveDraftEnabled, setSaveDraftEnabled] = useState(initial.saveEnabled);
  const [feedback, setFeedback] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timeoutId = window.setTimeout(() => setFeedback(''), 2600);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  useEffect(() => {
    if (!copiedId) return undefined;
    const timeoutId = window.setTimeout(() => setCopiedId(null), 1800);
    return () => window.clearTimeout(timeoutId);
  }, [copiedId]);

  function handleShuffle() {
    setPromptIndex((current) => {
      const next = pickNextPromptIndex(current, REFLECTION_PROMPTS.length);
      if (saveDraftEnabled) writeSavedDraft(true, note, next);
      return next;
    });
  }

  function handleNoteChange(event) {
    const nextNote = event.target.value.slice(0, REFLECT_MAX_LENGTH);
    setNote(nextNote);
    if (saveDraftEnabled) {
      writeSavedDraft(true, nextNote, promptIndex);
    }
  }

  function handleToggleDraftSave() {
    const nextEnabled = !saveDraftEnabled;
    setSaveDraftEnabled(nextEnabled);
    writeSavedDraft(nextEnabled, note, promptIndex);
    setFeedback(
      nextEnabled
        ? 'Draft auto-save is on (stored only in this browser).'
        : 'Draft auto-save turned off. Your saved reflections are safe.',
    );
  }

  function handleSaveReflection() {
    const trimmed = note.trim();
    if (!trimmed) return;
    const entry = createReflectionEntry({
      note: trimmed,
      promptIndex,
      mood: currentMood,
    });
    const nextEntries = [entry, ...savedEntries];
    onSaveEntries(nextEntries);
    setNote('');
    if (saveDraftEnabled) {
      writeSavedDraft(true, '', promptIndex);
    }
    setFeedback('Saved privately on this device.');
  }

  function handleClearDraft() {
    setNote('');
    if (saveDraftEnabled) {
      writeSavedDraft(true, '', promptIndex);
    }
  }

  function handleDeleteEntry(id) {
    const nextEntries = savedEntries.filter((entry) => entry.id !== id);
    onSaveEntries(nextEntries);
    setConfirmDeleteId(null);
  }

  function handleClearAll() {
    onSaveEntries([]);
    setConfirmClearAll(false);
    setSearchQuery('');
  }

  function handleLoadIntoEditor(entry) {
    setPromptIndex(entry.promptIndex);
    setNote(entry.note);
    if (saveDraftEnabled) {
      writeSavedDraft(true, entry.note, entry.promptIndex);
    }
    setView('write');
    setFeedback('Loaded into editor.');
  }

  async function handleCopyEntry(entry) {
    const text = `${entry.promptText}\n\n${entry.note}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
    } catch {
      setFeedback('Could not copy automatically — select the text to copy.');
    }
  }

  function handleExport() {
    const content = buildReflectionsExportText(savedEntries);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `romsay-reflections-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback('Downloaded your reflections as a .txt file.');
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleEntries = normalizedQuery
    ? savedEntries.filter(
        (entry) =>
          entry.note.toLowerCase().includes(normalizedQuery) ||
          entry.promptText.toLowerCase().includes(normalizedQuery),
      )
    : savedEntries;

  return (
    <div className="gp-pane gp-reflect">
      <div className="gp-reflect-switch" role="group" aria-label="Reflection view">
        <button
          type="button"
          className={`gp-subtab ${view === 'write' ? 'is-active' : ''}`}
          aria-pressed={view === 'write'}
          onClick={() => setView('write')}
        >
          <PenLine size={14} aria-hidden="true" />
          Write
        </button>
        <button
          type="button"
          className={`gp-subtab ${view === 'saved' ? 'is-active' : ''}`}
          aria-pressed={view === 'saved'}
          onClick={() => setView('saved')}
        >
          <History size={14} aria-hidden="true" />
          Saved ({savedEntries.length})
        </button>
      </div>

      {view === 'write' ? (
        <>
          <div className="gp-prompt-card">
            <div className="gp-prompt-head">
              <span className="gp-prompt-meta">
                Prompt {promptIndex + 1} of {REFLECTION_PROMPTS.length}
              </span>
              <button type="button" className="gp-shuffle" onClick={handleShuffle}>
                <Shuffle size={14} aria-hidden="true" />
                Shuffle prompt
              </button>
            </div>
            <p className="gp-prompt-text" aria-live="polite">
              {REFLECTION_PROMPTS[promptIndex]}
            </p>
          </div>

          <div className="gp-field">
            <div className="gp-label-row">
              <label htmlFor="gentle-pause-note" className="gp-field-label">
                A few words for yourself
              </label>
              <span className="gp-char-count" aria-live="off">
                {note.length}/{REFLECT_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="gentle-pause-note"
              className="gp-textarea"
              rows={3}
              maxLength={REFLECT_MAX_LENGTH}
              placeholder="Write a sentence or two — no need to make it neat."
              value={note}
              onChange={handleNoteChange}
            />
            <div className="gp-reflect-actions">
              <button
                type="button"
                className="gp-btn gp-btn--primary gp-btn--compact"
                onClick={handleSaveReflection}
                disabled={!note.trim()}
              >
                <Bookmark size={15} aria-hidden="true" />
                Save reflection
              </button>
              <button
                type="button"
                className="gp-btn gp-btn--ghost gp-btn--compact"
                onClick={handleClearDraft}
                disabled={!note}
              >
                Clear
              </button>
              <button
                type="button"
                className={`gp-save-toggle ${saveDraftEnabled ? 'is-on' : ''}`}
                role="switch"
                aria-checked={saveDraftEnabled}
                onClick={handleToggleDraftSave}
              >
                <span>Keep draft</span>
              </button>
            </div>
            <p className="gp-privacy-note" role="status">
              {feedback ||
                'Saved reflections stay privately in this browser — never uploaded anywhere.'}
            </p>
          </div>
        </>
      ) : (
        <div className="gp-saved-wrap">
          {savedEntries.length > 0 && (
            <div className="gp-saved-toolbar">
              {savedEntries.length >= 3 ? (
                <label className="gp-search">
                  <Search size={14} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Search reflections…"
                    aria-label="Search saved reflections"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                </label>
              ) : (
                <span className="gp-saved-hint">Stored only on this device</span>
              )}
              <div className="gp-saved-tools">
                <button type="button" className="gp-tool-btn" onClick={handleExport}>
                  <Download size={13} aria-hidden="true" />
                  Export
                </button>
                {confirmClearAll ? (
                  <span className="gp-confirm-inline">
                    <button
                      type="button"
                      className="gp-tool-btn gp-tool-btn--danger"
                      onClick={handleClearAll}
                    >
                      Confirm clear
                    </button>
                    <button
                      type="button"
                      className="gp-tool-btn"
                      onClick={() => setConfirmClearAll(false)}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="gp-tool-btn"
                    onClick={() => setConfirmClearAll(true)}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Clear all
                  </button>
                )}
              </div>
            </div>
          )}

          {savedEntries.length === 0 ? (
            <div className="gp-empty">
              <p>No saved reflections yet.</p>
              <small>Write a thought and tap “Save reflection” to keep it here to revisit anytime.</small>
              <button
                type="button"
                className="gp-btn gp-btn--ghost gp-btn--compact"
                onClick={() => setView('write')}
              >
                <PenLine size={14} aria-hidden="true" />
                Write a reflection
              </button>
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="gp-empty">
              <p>No matches for “{searchQuery}”.</p>
              <button
                type="button"
                className="gp-btn gp-btn--ghost gp-btn--compact"
                onClick={() => setSearchQuery('')}
              >
                Show all ({savedEntries.length})
              </button>
            </div>
          ) : (
            <div className="gp-saved-list" role="list" aria-label="Saved reflections">
              {visibleEntries.map((entry) => {
                const moodLabel = CHECK_IN_OPTIONS.find((item) => item.id === entry.mood)?.label;
                const isCopied = copiedId === entry.id;
                const isConfirming = confirmDeleteId === entry.id;
                return (
                  <article className="gp-entry" role="listitem" key={entry.id}>
                    <div className="gp-entry-head">
                      <span className="gp-entry-date">{formatSavedTimestamp(entry.savedAt)}</span>
                      {moodLabel && <span className="gp-entry-mood">{moodLabel}</span>}
                    </div>
                    <p className="gp-entry-prompt">{entry.promptText}</p>
                    <p className="gp-entry-note">{entry.note}</p>
                    <div className="gp-entry-actions">
                      <button
                        type="button"
                        className="gp-entry-btn"
                        onClick={() => handleCopyEntry(entry)}
                      >
                        {isCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                        {isCopied ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        className="gp-entry-btn"
                        onClick={() => handleLoadIntoEditor(entry)}
                      >
                        <PenLine size={13} aria-hidden="true" />
                        Reuse
                      </button>
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            className="gp-entry-btn gp-entry-btn--danger"
                            onClick={() => handleDeleteEntry(entry.id)}
                          >
                            Delete?
                          </button>
                          <button
                            type="button"
                            className="gp-entry-btn"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="gp-entry-btn gp-entry-btn--quiet"
                          aria-label="Delete reflection"
                          onClick={() => setConfirmDeleteId(entry.id)}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {feedback && (
            <p className="gp-privacy-note" role="status">
              {feedback}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
