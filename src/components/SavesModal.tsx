import React, { useCallback, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { CorruptBackupEntry, SaveSlotEntry } from '../types/save';
import {
  clearCorruptBackup,
  deleteSaveSlot,
  exportSaveToJson,
  getCorruptBackup,
  importSaveFromJson,
  listSaveSlotEntries,
  loadChapterCheckpointResult,
  writeSaveSlot,
} from '../engine/saveManager';
import { GAME_STATE_VERSION } from '../engine/initialState';
import { useGame, useGameUi } from '../store/GameContext';
import { useDialogMotion } from '../utils/dialogTransition';
import {
  EDITORIAL_EASE,
  MotionButton,
  PANEL_EXIT_TRANSITION,
  TACTILE_SPRING,
} from './motion/MotionPrimitives';

function downloadJsonBlob(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const SavesModal: React.FC = () => {
  const { gameState: state, loadSavedState, isSaveLoadLocked } = useGame();
  const { savesOpen: open, setSavesOpen } = useGameUi();
  const onClose = () => setSavesOpen(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [entries, setEntries] = useState<SaveSlotEntry[]>(() => listSaveSlotEntries());
  const [corruptBackup, setCorruptBackup] = useState<CorruptBackupEntry | null>(() =>
    getCorruptBackup(),
  );
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [errorIssues, setErrorIssues] = useState<string[]>([]);
  const [importText, setImportText] = useState<string>('');

  const checkpointResult = open ? loadChapterCheckpointResult() : null;

  const refreshModalData = useCallback(() => {
    setEntries(listSaveSlotEntries());
    setCorruptBackup(getCorruptBackup());
    setStatusMsg('');
    setErrorIssues([]);
  }, []);

  useDialogMotion(dialogRef, open, refreshModalData);

  const handleSaveSlot = (index: number) => {
    writeSaveSlot(index, state);
    setEntries(listSaveSlotEntries());
    setStatusMsg(`Saved to Slot ${index + 1}.`);
    setErrorIssues([]);
  };

  const handleLoadEntry = (entry: Extract<SaveSlotEntry, { status: 'valid' }>) => {
    if (isSaveLoadLocked) return;
    const label = entry.migratedFrom
      ? `Loaded save: ${entry.slot.label} (migrated from v${entry.migratedFrom}).`
      : `Loaded save: ${entry.slot.label}.`;
    loadSavedState(entry.slot.state, label, entry.warnings);
    onClose();
  };

  const handleDeleteSlot = (index: number) => {
    deleteSaveSlot(index);
    setEntries(listSaveSlotEntries());
    setStatusMsg(`Cleared Slot ${index + 1}.`);
    setErrorIssues([]);
  };

  const handleExportDownload = () => {
    const json = exportSaveToJson(state);
    const slug = state.civilian.alias.toLowerCase().replace(/\s+/g, '-') || 'run';
    downloadJsonBlob(json, `ascendance-save-${slug}.json`);
    setStatusMsg('Exported current run as JSON file.');
    setErrorIssues([]);
  };

  const handleImportText = (text: string, sourceLabel: string) => {
    if (isSaveLoadLocked) return;
    const res = importSaveFromJson(text);
    if (!res.ok) {
      setStatusMsg(res.error);
      setErrorIssues(res.issues);
      return;
    }
    setImportText('');
    setErrorIssues([]);
    const notice = res.migratedFrom
      ? `Imported ${sourceLabel} (migrated from v${res.migratedFrom}).`
      : `Imported ${sourceLabel} successfully!`;
    loadSavedState(res.state, notice, res.warnings);
    onClose();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      handleImportText(text, file.name);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <h2 id={titleId}>Saves &amp; Checkpoints</h2>
        <MotionButton className="btn" onClick={onClose}>
          Close
        </MotionButton>
      </div>

      <AnimatePresence initial={false}>
        {statusMsg && (
          <motion.div
            key={statusMsg}
            className="notice-box"
            style={{ marginBottom: '0.85rem' }}
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EDITORIAL_EASE } }}
            exit={{ opacity: 0, y: -4, transition: PANEL_EXIT_TRANSITION }}
          >
            <div>{statusMsg}</div>
            {errorIssues.length > 0 && (
              <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.15rem', fontSize: '0.8rem' }}>
                {errorIssues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isSaveLoadLocked && (
        <div
          className="notice-box"
          role="alert"
          style={{ marginBottom: '0.85rem', borderColor: 'var(--accent)' }}
        >
          <strong>Rescue Sequence Locked:</strong> Loading saved slots, checkpoints, or imported
          saves is disabled until this crisis resolves. You can still export a JSON backup.
        </div>
      )}

      {corruptBackup && (
        <div
          className="slot-card"
          style={{ marginBottom: '0.9rem', borderColor: 'var(--danger)' }}
        >
          <div className="slot-meta">
            <strong style={{ color: 'var(--danger)' }}>
              Quarantined Corrupted{' '}
              {corruptBackup.source === 'autosave' ? 'Auto-Save' : 'Checkpoint'}
            </strong>
            <span className="slot-sub">{corruptBackup.error}</span>
            {corruptBackup.issues.slice(0, 3).map((issue, idx) => (
              <span key={idx} className="slot-sub">
                • {issue}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            <MotionButton
              className="btn"
              onClick={() =>
                downloadJsonBlob(
                  corruptBackup.rawPayload,
                  `ascendance-quarantined-${corruptBackup.source}.json`,
                )
              }
            >
              Export Raw
            </MotionButton>
            <MotionButton
              className="btn btn-danger"
              onClick={() => {
                clearCorruptBackup();
                setCorruptBackup(null);
                setStatusMsg('Dismissed quarantined backup.');
              }}
            >
              Dismiss
            </MotionButton>
          </div>
        </div>
      )}

      {checkpointResult?.state && (
        <div className="slot-card" style={{ marginBottom: '1rem' }}>
          <div className="slot-meta">
            <strong>Chapter Checkpoint</strong>
            <span className="slot-sub">
              {checkpointResult.state.chapterTitle} · {checkpointResult.state.civilian.alias}
            </span>
          </div>
          <MotionButton
            className="btn"
            disabled={isSaveLoadLocked}
            title={
              isSaveLoadLocked
                ? 'Disabled during active rescue sequence'
                : 'Restore chapter checkpoint'
            }
            onClick={() => {
              if (isSaveLoadLocked) return;
              loadSavedState(
                checkpointResult.state!,
                `Restored chapter checkpoint (${checkpointResult.state!.chapterTitle}).`,
                checkpointResult.warnings,
              );
              onClose();
            }}
          >
            Restore Checkpoint
          </MotionButton>
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        {entries.map((entry) => {
          if (entry.status === 'corrupted') {
            return (
              <div
                key={entry.slotIndex}
                className="slot-card"
                style={{ borderColor: 'var(--danger)' }}
              >
                <div className="slot-meta">
                  <strong style={{ color: 'var(--danger)' }}>
                    Slot {entry.slotIndex + 1}: Corrupted Save
                  </strong>
                  <span className="slot-sub">{entry.error}</span>
                  {entry.issues.slice(0, 2).map((issue, idx) => (
                    <span key={idx} className="slot-sub">
                      • {issue}
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <MotionButton
                    className="btn"
                    onClick={() =>
                      downloadJsonBlob(
                        entry.rawPayload,
                        `ascendance-corrupted-slot-${entry.slotIndex + 1}.json`,
                      )
                    }
                  >
                    Export Raw
                  </MotionButton>
                  <MotionButton
                    className="btn btn-danger"
                    onClick={() => handleDeleteSlot(entry.slotIndex)}
                  >
                    Clear
                  </MotionButton>
                </div>
              </div>
            );
          }

          return (
            <div key={entry.slotIndex} className="slot-card">
              <div className="slot-meta">
                <strong>
                  Slot {entry.slotIndex + 1}:{' '}
                  {entry.status === 'valid' ? entry.slot.label : 'Empty'}
                </strong>
                <span className="slot-sub">
                  {entry.status === 'valid'
                    ? `Saved ${new Date(entry.slot.savedAt).toLocaleString()} · Path: ${entry.slot.alignmentPath}${
                        entry.migratedFrom
                          ? ` · Will migrate v${entry.migratedFrom}→v${GAME_STATE_VERSION}`
                          : ''
                      }`
                    : 'Click Save to store your current progress here.'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <MotionButton
                  className="btn btn-primary"
                  onClick={() => handleSaveSlot(entry.slotIndex)}
                >
                  Save
                </MotionButton>
                {entry.status === 'valid' && (
                  <>
                    <MotionButton
                      className="btn"
                      disabled={isSaveLoadLocked}
                      title={
                        isSaveLoadLocked ? 'Disabled during active rescue sequence' : 'Load slot'
                      }
                      onClick={() => handleLoadEntry(entry)}
                    >
                      Load
                    </MotionButton>
                    <MotionButton
                      className="btn btn-danger"
                      onClick={() => handleDeleteSlot(entry.slotIndex)}
                    >
                      Clear
                    </MotionButton>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
        <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem' }}>Export / Import Save JSON</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
          <MotionButton className="btn" onClick={handleExportDownload}>
            Download JSON Backup
          </MotionButton>
          <motion.label
            className="btn"
            style={{
              display: 'inline-block',
              opacity: isSaveLoadLocked ? 0.5 : 1,
              pointerEvents: isSaveLoadLocked ? 'none' : 'auto',
            }}
            aria-disabled={isSaveLoadLocked}
            whileHover={isSaveLoadLocked ? undefined : { y: -1, transition: TACTILE_SPRING }}
            whileTap={isSaveLoadLocked ? undefined : { scale: 0.97, transition: TACTILE_SPRING }}
          >
            Upload JSON File
            <input
              type="file"
              accept=".json,application/json"
              disabled={isSaveLoadLocked}
              onChange={handleImportFile}
              style={{ display: 'none' }}
            />
          </motion.label>
        </div>
        <textarea
          rows={3}
          className="text-input"
          placeholder={
            isSaveLoadLocked
              ? 'Save import is locked during the active rescue sequence.'
              : 'Or paste exported save JSON here...'
          }
          disabled={isSaveLoadLocked}
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
        />
        <div style={{ marginTop: '0.45rem' }}>
          <MotionButton
            className="btn"
            disabled={isSaveLoadLocked || !importText.trim()}
            onClick={() => handleImportText(importText, 'pasted JSON')}
          >
            Import Pasted JSON
          </MotionButton>
        </div>
      </div>
    </dialog>
  );
};
