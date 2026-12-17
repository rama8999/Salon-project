import ServiceImage from "./ServiceImage";
import { money } from "../utils";

export default function ServiceCard({ service, children }) {
  return (
    <div className="service-card">
      <ServiceImage service={service} />
      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="cat-pill">{service.category}</span>
          <small className="text-muted">⏱ {service.duration} min</small>
        </div>
        <h5 className="fw-bold">{service.name}</h5>
        <p className="text-muted small flex-grow-1">{service.description || "No description"}</p>
        <div className="d-flex justify-content-between align-items-center">
          <span className="price-tag">{money(service.price)}</span>
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}
