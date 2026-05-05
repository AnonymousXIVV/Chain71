import React, { useState, useRef, useEffect, useCallback } from 'react';
import { COUNTRY_LIST } from '../../countryData';
import './CountryPhoneInput.css';

function FlagImg({ code, name }) {
  const [err, setErr] = useState(false);
  if (!code || err) {
    return <span className="ciq-cp-flag-fallback">{code?.slice(0, 2) || '?'}</span>;
  }
  return (
    <img
      className="ciq-cp-flag"
      src={`https://flagcdn.com/20x15/${code.toLowerCase()}.png`}
      alt={name || code}
      onError={() => setErr(true)}
    />
  );
}

function SearchIcon() {
  return (
    <svg className="ciq-cp-search-icon" width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
    </svg>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg className={`ciq-cp-chevron${open ? ' ciq-cp-open' : ''}`}
      width="10" height="6" viewBox="0 0 10 6" fill="none">
      <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function useDropdown() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapRef = useRef(null);
  const searchRef = useRef(null);

  const close = useCallback(() => { setOpen(false); setSearch(''); }, []);

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 30);
  }, [open]);

  useEffect(() => {
    const h = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) close(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [close]);

  return { open, setOpen, search, setSearch, wrapRef, searchRef, close };
}

export function CountrySelect({ value, onChange, placeholder = 'Select country…' }) {
  const { open, setOpen, search, setSearch, wrapRef, searchRef, close } = useDropdown();

  const selected = COUNTRY_LIST.find(c => c.code === value) || null;

  const filtered = search.trim()
    ? COUNTRY_LIST.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase())
      )
    : COUNTRY_LIST;

  const select = (c) => { onChange(c); close(); };
  const clear = (e) => { e.stopPropagation(); onChange(null); };

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%' }}>
      <div
        className={`ciq-cp-trigger${open ? ' ciq-cp-open' : ''}`}
        onClick={() => open ? close() : setOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && (open ? close() : setOpen(true))}
      >
        {selected ? (
          <>
            <FlagImg code={selected.code} name={selected.name} />
            <span className="ciq-cp-trigger-name">{selected.name}</span>
            <span className="ciq-cp-trigger-dial">{selected.dial}</span>
            <button type="button" className="ciq-cp-trigger-clear" onClick={clear} tabIndex={-1}>×</button>
          </>
        ) : (
          <span className="ciq-cp-trigger-placeholder">{placeholder}</span>
        )}
        <ChevronIcon open={open} />
      </div>

      {open && (
        <div className="ciq-cp-dropdown">
          <div className="ciq-cp-search-wrap">
            <SearchIcon />
            <input
              ref={searchRef}
              className="ciq-cp-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search country…"
            />
          </div>
          <div className="ciq-cp-list">
            {filtered.length === 0
              ? <div className="ciq-cp-empty">No results</div>
              : filtered.map(c => (
                <div
                  key={c.code}
                  className={`ciq-cp-row${c.code === value ? ' ciq-cp-selected' : ''}`}
                  onClick={() => select(c)}
                >
                  <FlagImg code={c.code} name={c.name} />
                  <span className="ciq-cp-row-name">{c.name}</span>
                  <span className="ciq-cp-row-dial">{c.dial}</span>
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  );
}

export function PhoneInput({ dialCode, onDialCodeChange, number, onNumberChange }) {
  const { open, setOpen, search, setSearch, wrapRef, searchRef, close } = useDropdown();

  const selectedForDial = COUNTRY_LIST.find(c => c.dial === dialCode) || null;

  const filtered = search.trim()
    ? COUNTRY_LIST.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.dial.includes(search)
      )
    : COUNTRY_LIST;

  return (
    <div ref={wrapRef} className="ciq-phone-wrap">
      <div
        className={`ciq-phone-dial-btn${open ? ' ciq-cp-open' : ''}`}
        onClick={() => open ? close() : setOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && (open ? close() : setOpen(true))}
      >
        {selectedForDial
          ? <FlagImg code={selectedForDial.code} name={selectedForDial.name} />
          : <span style={{ fontSize: 16, lineHeight: 1 }}>🌐</span>
        }
        <span className={`ciq-phone-dial-code${!dialCode ? ' ciq-empty' : ''}`}>
          {dialCode || '+—'}
        </span>
        <ChevronIcon open={open} />
      </div>

      <input
        type="tel"
        className="ciq-phone-number"
        value={number}
        onChange={e => onNumberChange(e.target.value)}
        placeholder="Phone number"
      />

      {open && (
        <div className="ciq-cp-dropdown ciq-cp-dropdown-phone">
          <div className="ciq-cp-search-wrap">
            <SearchIcon />
            <input
              ref={searchRef}
              className="ciq-cp-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search country or code…"
            />
          </div>
          <div className="ciq-cp-list">
            {filtered.length === 0
              ? <div className="ciq-cp-empty">No results</div>
              : filtered.map(c => (
                <div
                  key={c.code}
                  className={`ciq-cp-row${c.dial === dialCode && c.code === selectedForDial?.code ? ' ciq-cp-selected' : ''}`}
                  onClick={() => { onDialCodeChange(c.dial); close(); }}
                >
                  <FlagImg code={c.code} name={c.name} />
                  <span className="ciq-cp-row-name">{c.name}</span>
                  <span className="ciq-cp-row-dial">{c.dial}</span>
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  );
}
