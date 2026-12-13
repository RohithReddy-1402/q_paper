import React, { useEffect, useMemo, useRef, useState } from "react";
import { searchCourses } from "../utils/courseCatalog";

/**
 * Search box that suggests known courses (syllabus + subjects of existing
 * papers). Picking one calls onSelect(course); it never blocks manual entry.
 */
export default function CourseCombobox({ catalog, onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);

  const results = useMemo(() => searchCourses(catalog, query), [catalog, query]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const pick = (course) => {
    onSelect(course);
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault(); // don't submit the form
      pick(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && query.trim().length >= 2;

  return (
    <div className="form-group" ref={boxRef} style={{ position: "relative" }}>
      <label htmlFor="course-search">Find your subject (auto-fills the details)</label>
      <input
        type="text"
        id="course-search"
        autoComplete="off"
        placeholder="Type a code or name, e.g. CSIC-101, data structures"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showList}
        aria-controls="course-search-list"
      />
      {showList && (
        <ul
          id="course-search-list"
          role="listbox"
          className="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg"
          style={{ top: "100%", listStyle: "none", padding: 0, margin: "4px 0 0" }}
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-gray-500">
              No match — just fill the details below manually.
            </li>
          ) : (
            results.map((c, i) => (
              <li
                key={`${c.code}|${c.title}`}
                role="option"
                aria-selected={i === active}
                // mousedown (not click) so it fires before the input loses focus
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(c);
                }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer px-3 py-2 text-sm ${
                  i === active ? "bg-indigo-50" : "bg-white"
                }`}
              >
                <span className="font-semibold text-gray-900">{c.code}</span>
                <span className="text-gray-700"> · {c.title}</span>
                {c.semester && <span className="text-gray-400"> · Sem {c.semester}</span>}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
