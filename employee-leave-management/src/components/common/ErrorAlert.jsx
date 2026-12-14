export default function ErrorAlert({ error, onRetry, onDismiss }) {
  if (!error) return null;

  const isBackendOffline = Boolean(error.isBackendUnavailable);
  const title = isBackendOffline
    ? 'Backend Service Unavailable'
    : 'Unable to Complete Request';
  const message =
    typeof error === 'string'
      ? error
      : error.message || 'An unexpected error occurred.';

  return (
    <div
      className={`alert ${isBackendOffline ? 'alert-warning' : 'alert-danger'} d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 border shadow-sm`}
      role="alert"
    >
      <div className="d-flex align-items-start gap-2">
        <i
          className={`bi ${isBackendOffline ? 'bi-wifi-off' : 'bi-exclamation-triangle-fill'} fs-5 mt-1`}
        />
        <div>
          <div className="fw-semibold">{title}</div>
          <div className="small">{message}</div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        {onRetry && (
          <button
            type="button"
            className={`btn btn-sm ${isBackendOffline ? 'btn-warning' : 'btn-outline-danger'}`}
            onClick={onRetry}
          >
            <i className="bi bi-arrow-clockwise me-1" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss alert"
            onClick={onDismiss}
          />
        )}
      </div>
    </div>
  );
}
