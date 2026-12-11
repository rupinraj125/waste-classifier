import React from 'react'
import { Camera, Upload, ScanSearch, RotateCcw, Volume2, Square } from 'lucide-react'
import Dots from './Dots.jsx'

// Mobile: pinned to the bottom (thumb zone). Desktop (≥960px): inline under the photo.
export default function BottomBar({ phase, notWaste, onTakePhoto, onUpload, onAnalyse, onReset, speaking, canListen, onListen, onStop }) {
  // After a "not waste" photo (face, pet, screenshot…) go straight back to picking a new one
  const isIdle    = phase === 'idle' || (phase === 'result' && notWaste)
  const isLoading = phase === 'classifying' || phase === 'analysing'
  const isResult  = phase === 'result' && !notWaste

  return (
    <div className="action-bar">
      {isIdle && (
        <>
          <button onClick={onTakePhoto} className="btn btn-primary">
            <Camera size={19} /> Take photo
          </button>
          <button onClick={onUpload} className="btn btn-ghost" style={{ flex: 1 }}>
            <Upload size={18} /> Upload
          </button>
        </>
      )}

      {!isIdle && !isResult && (
        <button onClick={isLoading ? undefined : onAnalyse} disabled={isLoading} className="btn btn-primary">
          {isLoading
            ? <><Dots color="#fff" />&nbsp;{phase === 'classifying' ? 'Identifying…' : 'Analysing…'}</>
            : <><ScanSearch size={19} /> Identify &amp; analyse</>}
        </button>
      )}

      {isResult && (
        <>
          {canListen && (
            <button onClick={speaking ? onStop : onListen}
              className={`btn btn-ghost bar-listen${speaking ? ' is-on' : ''}`}
              aria-label={speaking ? 'Stop reading' : 'Read steps aloud'}>
              {speaking ? <Square size={17} /> : <Volume2 size={18} />}
              <span className="bar-listen-label">{speaking ? 'Stop' : 'Listen'}</span>
            </button>
          )}
          <button onClick={onReset} className="btn btn-primary">
            <Camera size={18} /> Scan another
          </button>
        </>
      )}

      {!isIdle && !isResult && (
        <button onClick={onReset} disabled={isLoading} aria-label="Start over" title="Start over" className="btn btn-ghost btn-icon">
          <RotateCcw size={18} />
        </button>
      )}
    </div>
  )
}
