function AuthLayout({ badge, children, description, title }) {
  return (
    <main className="auth-shell">
      <section className="hero-panel">
        <span className="eyebrow">{badge}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
      <section className="card-panel">
        <div className="card auth-card">{children}</div>
      </section>
    </main>
  );
}

export default AuthLayout;

