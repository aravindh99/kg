import "./Card.css";

export default function Card({ 
  children, 
  className = "", 
  title, 
  actions,
  padding = true 
}) {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {actions && <div className="card-actions">{actions}</div>}
        </div>
      )}
      <div className={`card-body ${padding ? "card-body-padding" : ""}`}>
        {children}
      </div>
    </div>
  );
}
