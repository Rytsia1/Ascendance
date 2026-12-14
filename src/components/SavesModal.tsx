import React, { useEffect, useId, useRef, useState } from 'react';
import type { GameState } from '../types/gameState';
import type { SaveSlot } from '../types/save';
import {
  deleteSaveSlot,
  exportSaveToJson,
  importSaveFromJson,
  listSaveSlots,
  loadChapterCheckpoint,
  writeSaveSlot,
} from '../engine/saveManager';

interface SavesModalProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onLoadState: (loaded: GameState, notice: string) => void;
}

export const SavesModal: React.FC<SavesModalProps> = ({
  open,
  state,
  onClose,
  onLoadState,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [slots, setSlots] = useState<Array<SaveSlot | null>>(() => listSaveSlots());
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [importText, setImportText] = useState<string>('');
  const checkpoint = open ? loadChapterCheckpoint() : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setSlots(listSaveSlots());
      setStatusMsg('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for <dialog closedby="any"> light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const onClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

  const handleSaveSlot = (index: number) => {
    writeSaveSlot(index, state);
    setSlots(listSaveSlots());
    setStatusMsg(`Saved to Slot ${index + 1}.`);
  };

  const handleLoadSlot = (slot: SaveSlot) => {
    onLoadState(slot.state, `Loaded save: ${slot.label}.`);
    onClose();
  };

  const handleDeleteSlot = (index: number) => {
    deleteSaveSlot(index);
    setSlots(listSaveSlots());
    setStatusMsg(`Cleared Slot ${index + 1}.`);
  };

  const handleExportDownload = () => {
    const json = exportSaveToJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ascendant-save-${state.civilian.alias.toLowerCase().replace(/\s+/g, '-') || 'run'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported current run as JSON file.');
  };

  const handleImportSubmit = () => {
    const res = importSaveFromJson(importText);
    if (!res.ok) {
      setStatusMsg(res.error);
      return;
    }
    setImportText('');
    onLoadState(res.state, 'Imported save successfully!');
    onClose();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importSaveFromJson(text);
      if (!res.ok) {
        setStatusMsg(res.error);
      } else {
        onLoadState(res.state, `Imported save from ${file.name}.`);
        onClose();
      }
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
        <h2 id={titleId}>Saves & Checkpoints</h2>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>

      {statusMsg && (
        <div className="notice-box" style={{ marginBottom: '0.85rem' }} role="status">
          {statusMsg}
        </div>
      )}

      {checkpoint && (
        <div className="slot-card" style={{ marginBottom: '1rem' }}>
          <div className="slot-meta">
            <strong>Chapter Checkpoint</strong>
            <span className="slot-sub">
              {checkpoint.chapterTitle} · {checkpoint.civilian.alias}
            </span>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              onLoadState(checkpoint, `Restored chapter checkpoint (${checkpoint.chapterTitle}).`);
              onClose();
            }}
          >
            Restore Checkpoint
          </button>
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        {slots.map((slot, idx) => (
          <div key={idx} className="slot-card">
            <div className="slot-meta">
              <strong>
                Slot {idx + 1}: {slot ? slot.label : 'Empty'}
              </strong>
              <span className="slot-sub">
                {slot
                  ? `Saved ${new Date(slot.savedAt).toLocaleString()} · Path: ${slot.alignmentPath}`
                  : 'Click Save to store your current progress here.'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button type="button" className="btn btn-primary" onClick={() => handleSaveSlot(idx)}>
                Save
              </button>
              {slot && (
                <>
                  <button type="button" className="btn" onClick={() => handleLoadSlot(slot)}>
                    Load
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDeleteSlot(idx)}
                  >
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
        <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem' }}>Export / Import Save JSON</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
          <button type="button" className="btn" onClick={handleExportDownload}>
            Download JSON Backup
          </button>
          <label className="btn" style={{ display: 'inline-block' }}>
            Upload JSON File
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              style={{ display: 'none' }}
            />
          </label>
        </div>
        <textarea
          rows={3}
          className="text-input"
          placeholder="Or paste exported save JSON here..."
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
        />
        <div style={{ marginTop: '0.45rem' }}>
          <button
            type="button"
            className="btn"
            disabled={!importText.trim()}
            onClick={handleImportSubmit}
          >
            Import Pasted JSON
          </button>
        </div>
      </div>
    </dialog>
  );
};
