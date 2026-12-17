import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api";
import { money, statusClass } from "../../utils";
import useToast from "../../components/useToast";

// loads Razorpay checkout.js only once
function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// CUSTOMER: choose how to pay for an appointment (Online with Razorpay / Pay at salon)
function Payment() {
  const { appointmentid } = useParams();
  const navigate = useNavigate();
  const [toast, showToast] = useToast();
  const [appt, setAppt] = useState(null);
  const [onlineEnabled, setOnlineEnabled] = useState(false);
  const [paying, setPaying] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  function load() {
    return api
      .get(`/user/appointments/${appointmentid}`)
      .then((res) => {
        setAppt(res.data.appointment);
        setOnlineEnabled(res.data.online_payment);
      })
      .catch(() => showToast("Appointment not found", "danger"));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [appointmentid]);

  async function payOnline() {
    setPaying(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Could not load Razorpay. Check your internet connection.");

      // STEP 1: create the order on the server (amount is taken from the database)
      const orderRes = await api.post("/user/payment/create", { appointmentid: Number(appointmentid) });
      const data = orderRes.data;

      const options = {
        key: data.razorpay_key,
        amount: data.order.amount,
        currency: data.order.currency,
        order_id: data.order.order_id,
        name: "SalonEase",
        description: `${appt.service} - ${appt.date} ${appt.time}`,
        prefill: { name: user.username, email: user.useremail },
        theme: { color: "#0f172a" },
        modal: { ondismiss: () => setPaying(false) },

        // STEP 2: after payment, send the signature to the server to verify
        handler: async function (response) {
          try {
            const verifyRes = await api.post("/user/payment/verify", {
              appointmentid: Number(appointmentid),
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            showToast(verifyRes.data.message);
            await load();
            setTimeout(() => navigate("/my-appointments"), 1800);
          } catch (err) {
            showToast(err.response?.data?.message || "Payment verification failed", "danger");
          } finally {
            setPaying(false);
          }
        },
      };

      const razor = new window.Razorpay(options);
      razor.on("payment.failed", (resp) => {
        showToast(resp.error?.description || "Payment failed", "danger");
        setPaying(false);
      });
      razor.open();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Payment failed", "danger");
      setPaying(false);
    }
  }

  if (!appt) return <div className="container py-5">{toast}<p>Loading...</p></div>;

  const isPaid = appt.payment_status === "paid";
  const canPay = !isPaid && (appt.status === "pending" || appt.status === "confirmed");

  return (
    <div className="container py-4" style={{ maxWidth: 640 }}>
      {toast}
      <div className="panel">
        <h3 className="page-title mb-3">Payment</h3>

        <table className="table">
          <tbody>
            <tr><th>Appointment #</th><td>{appt.appointmentid}</td></tr>
            <tr><th>Service</th><td>{appt.service}</td></tr>
            <tr><th>Date / Time</th><td>{appt.date} at {appt.time}</td></tr>
            <tr><th>Status</th><td><span className={`badge bg-${statusClass[appt.status]}`}>{appt.status}</span></td></tr>
            <tr><th>Amount to pay</th><td className="price-tag">{money(appt.price)}</td></tr>
          </tbody>
        </table>

        {isPaid && (
          <div className="alert alert-success">
            ✅ Paid ({appt.payment_method === "online" ? "Online - Razorpay" : "Cash at salon"}). Thank you!
          </div>
        )}

        {canPay && (
          <>
            <button className="btn btn-success w-100 mb-2 py-2" onClick={payOnline} disabled={paying || !onlineEnabled}>
              {paying ? "Processing..." : `💳 Pay Online ${money(appt.price)} (Card / UPI / Netbanking)`}
            </button>
            {!onlineEnabled && <div className="small text-danger mb-2">Online payment is not set up yet (Razorpay keys missing in backend .env).</div>}
            <button className="btn btn-outline-dark w-100 py-2" disabled={paying}
              onClick={() => { showToast("Booked! Please pay cash at the salon."); setTimeout(() => navigate("/my-appointments"), 1200); }}>
              🏪 Pay at Salon (cash)
            </button>
          </>
        )}

        {!canPay && !isPaid && <div className="alert alert-secondary">This appointment is {appt.status}, payment is not available.</div>}

        <button className="btn btn-link mt-3 p-0" onClick={() => navigate("/my-appointments")}>← Back to My Appointments</button>
      </div>
    </div>
  );
}

export default Payment;
