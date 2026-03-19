function PageLoader({ message = "Loading..." }) {
  return (
    <main className="page-loader-shell">
      <div className="page-loader-card">
        <span className="spinner" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </main>
  );
}

export default PageLoader;

