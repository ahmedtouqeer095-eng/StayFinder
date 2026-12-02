
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

interface Booking {
  id: string;
  hotel_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: string;
}

function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!user || !bookingId) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", bookingId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        setMessage(error.message);
      } else if (!data) {
        setMessage("Booking not found.");
      } else {
        setBooking(data as Booking);
      }

      setLoading(false);
    };

    fetchBooking();
  }, [bookingId, user]);

  const total = Number(booking?.total_price || 0);
  const advance = Math.round(total * 10) / 100;
  const remaining = total - advance;

  const handlePayment = async () => {
    if (!booking) return;

    setMessage("");

    if (booking.status !== "pending") {
      setMessage("This booking is not awaiting payment.");
      return;
    }

    try {
      setProcessing(true);

      const { error } = await supabase.rpc(
        "complete_sandbox_payment",
        {
          p_booking_id: booking.id,
        }
      );

      if (error) {
        setMessage(error.message);
        return;
      }

      setPaymentSuccess(true);

      setBooking({
        ...booking,
        status: "confirmed",
      });
    } catch {
      setMessage("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="hotels-page">
          <p>Loading payment details...</p>
        </main>
      </>
    );
  }

  if (!booking) {
    return (
      <>
        <Navbar />
        <main className="hotels-page">
          <h2>{message || "Booking not found."}</h2>
          <button onClick={() => navigate("/my-bookings")}>
            Back to My Bookings
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="hotels-page">
        <section className="all-hotels-section">
          <div className="hotel-card" style={{ padding: "24px" }}>
            <h1>Payment Details</h1>

            <p><strong>Hotel:</strong> {booking.hotel_name}</p>
            <p><strong>Check-in:</strong> {booking.check_in}</p>
            <p><strong>Check-out:</strong> {booking.check_out}</p>
            <p><strong>Guests:</strong> {booking.guests}</p>

            <hr />

            <h3>Booking Summary</h3>

            <p>
              Total Booking Amount: Rs. {total.toLocaleString()}
            </p>

            <p>
              Advance Payment (10%): Rs. {advance.toLocaleString()}
            </p>

            <p>
              Remaining at Hotel (90%): Rs. {remaining.toLocaleString()}
            </p>

            {paymentSuccess ? (
              <div>
                <h2 style={{ color: "green" }}>
                  Demo Payment Successful!
                </h2>
                <p>Your booking is now confirmed.</p>
                <p>No real money was transferred.</p>

                <button
                  className="signup-btn"
                  onClick={() => navigate("/my-bookings")}
                >
                  View My Bookings
                </button>
              </div>
            ) : (
              <>
                {booking.status !== "pending" && (
                  <p>This booking is already processed.</p>
                )}

                {message && (
                  <p style={{ color: "red" }}>{message}</p>
                )}

                <button
                  type="button"
                  className="signup-btn"
                  onClick={handlePayment}
                  disabled={
                    processing ||
                    booking.status !== "pending"
                  }
                >
                  {processing
                    ? "Processing Payment..."
                    : `Pay Rs. ${advance.toLocaleString()} (Demo)`}
                </button>
              </>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default Payment;
