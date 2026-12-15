/** Full-screen blur with a spinner while something the user started is running. */
export function BusyOverlay({ message }: { message: string }) {
  return (
    <div className="overlay" role="status" aria-live="polite">
      <div className="overlay-box">
        <span className="spinner" aria-hidden />
        <span>{message}</span>
      </div>
    </div>
  );
}
