'use client';

import { useState, useRef, useEffect } from 'react';

export interface SearchGuidanceProps {
  id?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  popularSearches?: string[];
  storageKey?: string;
  hintText?: string;
  ariaLabel?: string;
  debounceMs?: number;
}

export default function SearchGuidance({
  id = 'search-input',
  placeholder = 'Search...',
  value,
  onChange,
  popularSearches = [],
  storageKey = 'recent_searches',
  hintText = 'Filter items by typing search keywords.',
  ariaLabel = 'Search input with guidance dropdown',
  debounceMs = 300,
}: SearchGuidanceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  // Sync state during render when prop `value` changes (prevents cascading renders)
  if (prevValue !== value) {
    setPrevValue(value);
    setInputValue(value);
  }
   
  // Debounce calling the parent onChange callback
  useEffect(() => {
    if (inputValue === value) return;

    const timer = setTimeout(() => {
      onChange(inputValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [inputValue, value, onChange, debounceMs]);

  // Lazy state initialization from localStorage to avoid cascading renders
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string');
        }
      }
    } catch (error) {
      console.error('Failed to load recent searches:', error);
    }
    return [];
  });
  const containerRef = useRef<HTMLDivElement>(null);

  // Close guidance on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter popular and recent searches based on local input value
  const query = inputValue.trim().toLowerCase();

  const filteredPopular = query
    ? popularSearches.filter((term) => term.toLowerCase().includes(query))
    : popularSearches;

  const filteredRecent = query
    ? recentSearches.filter((term) => term.toLowerCase().includes(query))
    : recentSearches;

  // Save term to recent searches
  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;

    const currentList = Array.isArray(recentSearches) ? recentSearches : [];
    const updated = [
      trimmed,
      ...currentList.filter(
        (item) => typeof item === 'string' && item.toLowerCase() !== trimmed.toLowerCase()
      ),
    ].slice(0, 5);
    setRecentSearches(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save search term:', error);
    }
  };

  // Select a suggestion term immediately
  const handleSelectSearch = (term: string) => {
    setInputValue(term);
    onChange(term);
    saveRecentSearch(term);
    setIsOpen(false);
  };

  // Immediate search trigger on Enter keypress
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (inputValue.trim()) {
        saveRecentSearch(inputValue);
      }
      onChange(inputValue);
      setIsOpen(false);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Clear recent searches history
  const clearRecentSearches = () => {
    setRecentSearches([]);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(storageKey);
      } catch (error) {
        console.error('Error clearing recent searches:', error);
      }
    }
  };

  return (
    <div className="relative flex-1 w-full md:w-1/2" ref={containerRef}>
      <div className="relative flex items-center w-full">
        {/* Search Magnifying Glass Icon */}
        <span
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-grey-500 pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
        </span>

        {/* Search Input Field */}
        <input
          id={id}
          type="search"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="form-input w-full  pl-10 pr-9 py-2.5 rounded-lg border border-beige-500 bg-white text-s text-grey-900 outline-none transition-colors focus:border-grey-900"
          aria-label={ariaLabel}
          aria-controls={`${id}-guidance`}
          autoComplete="off"
        />

        {/* Clear Search Value Button (X) */}
        {inputValue && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-grey-500 hover:text-grey-900 hover:bg-grey-100 flex items-center justify-center w-6 h-6 rounded-full transition-colors"
            onClick={() => {
              setInputValue('');
              onChange('');
              setIsOpen(true);
            }}
            aria-label="Clear search text"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        )}
      </div>

      {/* Search Guidance Popover Dropdown */}
      {isOpen && (
        <div
          id={`${id}-guidance`}
          className="absolute top-[calc(100%+0.5rem)] left-0 right-0 bg-white p-4 border border-grey-100 rounded-xl shadow-xl z-50 flex flex-col gap-3.5 max-h-80 overflow-y-auto"
          role="region"
          aria-label="Search guidance and suggestions"
        >
          {/* Hint text header */}
          <p className="text-xs text-grey-500 leading-relaxed border-b border-grey-100 pb-2.5">
            {hintText}
          </p>

          {/* Recent Searches Section */}
          {filteredRecent.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[0.7rem] font-bold uppercase tracking-wider text-grey-500 flex items-center gap-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z" />
                  </svg>
                  Recent Searches
                </span>
                <button
                  type="button"
                  className="text-xs text-grey-500 hover:text-red hover:underline transition-colors"
                  onClick={clearRecentSearches}
                >
                  Clear history
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {filteredRecent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="px-3 py-1.5 rounded-full bg-beige-100 text-grey-900 text-xs font-medium hover:bg-grey-900 hover:text-white transition-colors border border-transparent"
                    onClick={() => handleSelectSearch(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Popular / Quick Suggestions Section */}
          {filteredPopular.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[0.7rem] font-bold uppercase tracking-wider text-grey-500 flex items-center gap-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
                  </svg>
                  {query ? 'Matching Suggestions' : 'Popular Searches'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {filteredPopular.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="px-3 py-1.5 rounded-full bg-grey-100 border border-grey-100 text-grey-900 text-xs font-medium hover:bg-green hover:text-grey-400 transition-colors"
                    onClick={() => handleSelectSearch(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

         
        </div>
      )}
    </div>
  );
}
