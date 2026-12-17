import { CATEGORY_ICON } from "../utils";

export default function ServiceImage({ service }) {
  if (service.image) {
    return <img src={service.image} alt={service.name} className="service-img" />;
  }
  return <div className="service-img-placeholder">{CATEGORY_ICON[service.category] || "✂️"}</div>;
}
