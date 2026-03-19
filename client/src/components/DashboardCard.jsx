function DashboardCard({ actions, children, eyebrow, title }) {
  return (
    <article className="card dashboard-card">
      <div className="card-head">
        <div>
          {eyebrow ? <span className="card-tag">{eyebrow}</span> : null}
          {title ? <h2>{title}</h2> : null}
        </div>
        {actions ? <div className="actions">{actions}</div> : null}
      </div>
      {children}
    </article>
  );
}

export default DashboardCard;

