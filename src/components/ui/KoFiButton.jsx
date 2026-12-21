// src/components/ui/KoFiButton.jsx

// Minimal Ko-fi button — opens Ko-fi page in a new tab.
// Kept intentionally simple to avoid injecting external scripts or breaking layout.
export default function KoFiButton() {
  return (
    <a
      href="https://ko-fi.com/M4M41YC712"
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 px-2 py-1.5 rounded-xl mt-4"
      aria-label="Apóyame en Ko-fi"
      title="Apóyame en Ko-fi"
    >
      {/* Simple coffee emoji as icon to avoid external assets */}
      <span aria-hidden>☕</span>
      <span className="whitespace-nowrap p-1">Apóyame en Ko-fi</span>
    </a>
  );
}
