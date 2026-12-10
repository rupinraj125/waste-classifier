import React, { useId } from 'react'

// Brand mark: a bin inside a camera viewfinder — "scan it, then bin it right".
// Same artwork as /public/logo.svg; ids are unique so several can render at once.
export default function Logo({ size = 36, style }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" role="img" aria-label="Which Bin? logo" style={{ flexShrink: 0, ...style }}>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f8ef7" />
          <stop offset="1" stopColor="#16c47f" />
        </linearGradient>
        <linearGradient id={`${id}rib`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="512" y2="512">
          <stop offset="0" stopColor="#4f8ef7" />
          <stop offset="1" stopColor="#16c47f" />
        </linearGradient>
        <linearGradient id={`${id}sh`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="118" fill={`url(#${id}bg)`} />
      <rect width="512" height="512" rx="118" fill={`url(#${id}sh)`} />
      <g fill="none" stroke="#fff" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round">
        <path d="M100 176 V140 a40 40 0 0 1 40-40 H176" />
        <path d="M336 100 H372 a40 40 0 0 1 40 40 V176" />
        <path d="M412 336 V372 a40 40 0 0 1-40 40 H336" />
        <path d="M176 412 H140 a40 40 0 0 1-40-40 V336" />
      </g>
      <g transform="rotate(-13 178 196)">
        <rect x="172" y="182" width="168" height="28" rx="14" fill="#fff" />
        <path d="M232 182 v-12 a10 10 0 0 1 10-10 h28 a10 10 0 0 1 10 10 v12" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
      </g>
      <path d="M186 228 H326 L313 362 a20 20 0 0 1-20 18 H219 a20 20 0 0 1-20-18 Z" fill="#fff" />
      <g stroke={`url(#${id}rib)`} strokeWidth="14" strokeLinecap="round">
        <line x1="235" y1="262" x2="238" y2="346" />
        <line x1="277" y1="262" x2="274" y2="346" />
      </g>
    </svg>
  )
}
