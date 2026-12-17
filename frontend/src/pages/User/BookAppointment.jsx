import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api";
import ServiceImage from "../../components/ServiceImage";
import useToast from "../../components/useToast";
import { money, todayStr, TIME_SLOTS } from "../../utils";

function BookAppointment() {
  const { serviceid } = useParams();
  const navigate = useNavigate();
  const [toast, showToast] = useToast();
  const [service, setService] = useState(null);
  const [form, setForm] = useState({ appointment_date: todayStr(), appointment_time: "", notes: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/services/${serviceid}`)
      .then((res) => setService(res.data.service))
      .catch(() => showToast("Service not found", "danger"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceid]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.appointment_time) return showToast("Please choose a time slot", "danger");
    setSaving(true);
    try {
      const res = await api.post("/user/book", { serviceid, ...form });
      showToast(res.data.message);
      setTimeout(() => navigate(`/payment/${res.data.appointmentid}`), 900);
    } catch (err) {
      showToast(err.response?.data?.message || "Booking failed", "danger");
      setSaving(false);
    }
  }

  if (!service) return <div className="container py-5">{toast}<p>Loading...</p></div>;

  return (
    <div className="container py-4" style={{ maxWidth: 900 }}>
      {toast}
      <div className="panel">
        <div className="row g-4">
          <div className="col-md-5">
            <div style={{ borderRadius: 12, overflow: "hidden" }}><ServiceImage service={service} /></div>
            <h4 className="fw-bold mt-3">{service.name}</h4>
            <p className="text-muted">{service.description}</p>
            <p className="mb-0"><span className="price-tag">{money(service.price)}</span> &nbsp; ⏱ {service.duration} min</p>
          </div>
          <div className="col-md-7">
            <h4 className="page-title mb-3">Book your appointment</h4>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Date</label>
                <input type="date" className="form-control" min={todayStr()} value={form.appointment_date}
                  onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Time (salon open 09:00 - 20:00)</label>
                <div className="d-flex flex-wrap gap-2">
                  {TIME_SLOTS.map((t) => (
                    <button type="button" key={t} onClick={() => setForm({ ...form, appointment_time: t })}
                      className={`btn btn-sm ${form.appointment_time === t ? "btn-dark" : "btn-outline-dark"}`}>{t}</button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Notes (optional)</label>
                <textarea className="form-control" rows="2" maxLength="255" value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any special request..." />
              </div>
              <button className="btn-dark-blue me-2" disabled={saving}>{saving ? "Booking..." : "Confirm Booking"}</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/services")}>Back</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookAppointment;
