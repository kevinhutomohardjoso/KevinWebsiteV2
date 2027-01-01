import React from 'react';

/**
 * Flat monochrome (currentColor) official-style icons for all 8 Software & Tools.
 * Adapts automatically to white on Dark Mode and black on Light Mode.
 */
export function ToolSvgIcon({ name }: { name: string }) {
  const key = name.toLowerCase();

  // Microsoft Excel: flat workbook + X badge
  if (key.includes('excel')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-1.5 14.5L10.3 13l-2.2 3.5H6.2l3-4.5-2.8-4.5h1.9l2 3.3 2-3.3h1.9l-2.8 4.5 3 4.5h-1.9ZM13 9V3.5L18.5 9H13Z" />
      </svg>
    );
  }

  // Microsoft Word: flat document + W monogram
  if (key.includes('word')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm.9 14.5h-1.6l-1.3-5.1-1.3 5.1H9.1L7.3 9.2h1.6l1 4.8 1.3-4.8h1.5l1.3 4.8 1-4.8h1.6l-1.7 7.3ZM13 9V3.5L18.5 9H13Z" />
      </svg>
    );
  }

  // Google Sheets: flat sheet grid
  if (key.includes('sheets')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14H6v-3h4v3Zm0-5H6V9h4v3Zm8 5h-6v-3h6v3Zm0-5h-6V9h6v3Z" />
      </svg>
    );
  }

  // Google Forms: flat form bullets + lines
  if (key.includes('forms')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-5 15a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm0-4a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm8 4h-6v-1.5h6V17Zm0-4h-6v-1.5h6V13Zm-4-4V3.5L18.5 9H13Z" />
      </svg>
    );
  }

  // Adobe Illustrator: flat Ai tile
  if (key.includes('illustrator')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6.4 5.5L7.1 16h1.7l.7-1.8h3.1l.7 1.8H15l-3.3-7.5h-1.3Zm.6 2.1 1 2.4h-2l1-2.4Zm5.2-.1v5.5h1.6v-5.5h-1.6Zm.8-2.3a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Z" />
      </svg>
    );
  }

  // CorelDRAW: official flat hot-air balloon silhouette
  if (key.includes('corel')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M12 2C7.8 2 4.5 5.1 4.5 9.2c0 3.2 2.4 6 4.7 8.1.3.3.7.7.8.7h4c.1 0 .5-.4.8-.7 2.3-2.1 4.7-4.9 4.7-8.1C19.5 5.1 16.2 2 12 2Zm0 1.6c1.5 1.1 2.4 3.2 2.4 5.6 0 2.7-1.1 5.1-2.4 7.1-1.3-2-2.4-4.4-2.4-7.1 0-2.4.9-4.5 2.4-5.6Zm-2 15.6h4v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2Z" />
      </svg>
    );
  }

  // Vercel: official flat triangle
  if (key.includes('vercel')) {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M12 4 21 19.5H3L12 4Z" />
      </svg>
    );
  }

  // Antigravity: official flat A-orbit mark
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Zm3.3 13.5-1-2.3H9.7l-1 2.3H6.8L11.1 7h1.8l4.3 9.5h-1.9ZM10.4 12.6h3.2L12 8.9l-1.6 3.7Z" />
    </svg>
  );
}
