export default function LoadingSpinner({
  message = 'Loading data...',
  size = 'md',
}) {
  const spinnerSizeClass = size === 'sm' ? 'spinner-border-sm' : '';
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5 text-secondary"
      role="status"
      aria-live="polite"
    >
      <div
        className={`spinner-border text-primary ${spinnerSizeClass}`}
        aria-hidden="true"
      />
      {message && <span className="mt-3 small fw-medium">{message}</span>}
    </div>
  );
}
