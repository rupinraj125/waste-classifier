import React from 'react'
import { Camera, Upload, ScanSearch, RotateCcw } from 'lucide-react'
import Dots from './Dots.jsx'

// Mobile: pinned to the bottom (thumb zone). Desktop (≥960px): inline under the photo.
export default function BottomBar({ phase, onTakePhoto, onUpload, onAnalyse, onReset }) {
  const isIdle    = phase === 'idle'
  const isLoading = phase === 'classifying' || phase === 'analysing'
  const isResult  = phase === 'result'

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
        <button onClick={onReset} className="btn btn-primary">
          <Camera size={18} /> Scan another item
        </button>
      )}

      {!isIdle && !isResult && (
        <button onClick={onReset} disabled={isLoading} aria-label="Start over" title="Start over" className="btn btn-ghost btn-icon">
          <RotateCcw size={18} />
        </button>
      )}
    </div>
  )
}
