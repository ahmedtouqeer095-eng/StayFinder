
import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Users, Hotel, XCircle } from "lucide-react";

import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

interface Booking {
  id: string;
  hotel_id: number;
  hotel_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
}

function MyBookings() {
  const { user, isLoading: authLoading } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }

    const fetchBookings = async () => {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setBookings((data ?? []) as Booking[]);
      }

      setLoading(false);
    };

    fetchBookings();
  }, [user, authLoading]);

  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId)
      .eq("user_id", user!.id)
      .neq("status", "cancelled");

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: "cancelled" }
          : booking
      )
    );
  };

  return (
    <>
      <Navbar />

      <main className="hotels-page">
        <section className="hotels-page-header">
          <span className="section-tag">YOUR STAYS</span>
          <h1>My Bookings</h1>
          <p>View and manage your hotel reservations.</p>
        </section>

        {loading ? (
          <p>Loading your bookings...</p>
        ) : errorMessage ? (
          <div className="empty-hotels">
            <h3>Unable to load bookings</h3>
            <p>{errorMessage}</p>
          </div>
        ) : !user ? (
          <div className="empty-hotels">
            <h3>Please Login</h3>
            <p>Login to view your bookings.</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="empty-hotels">
            <Hotel size={35} />
            <h3>No Bookings Yet</h3>
            <p>Your hotel reservations will appear here.</p>
          </div>
        ) : (
          <section className="all-hotels-section">
            <div className="all-hotels-heading">
              <h2>Your Reservations</h2>
              <span>{bookings.length} Bookings</span>
            </div>

            <div className="booking-list">
              {bookings.map((booking) => (
                <article className="hotel-card" key={booking.id}>
                  <div className="hotel-content">
                    <div className="hotel-heading">
                      <h3>{booking.hotel_name}</h3>
                      <span className={`booking-status ${booking.status}`}>
                        {booking.status}
                      </span>
                    </div>

                    <p>
                      <CalendarDays size={16} /> Check-in: {booking.check_in}
                    </p>

                    <p>
                      <CalendarDays size={16} /> Check-out: {booking.check_out}
                    </p>

                    <p>
                      <Users size={16} /> Guests: {booking.guests}
                    </p>

                    <p>
                      <MapPin size={16} /> Hotel ID: {booking.hotel_id}
                    </p>

                    <h3>
                      Total: Rs. {Number(booking.total_price).toLocaleString()}
                    </h3>

                    {booking.status !== "cancelled" && (
                      <button
                        type="button"
                        className="view-hotel-btn"
                        onClick={() => handleCancel(booking.id)}
                      >
                        <XCircle size={17} />
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

export default MyBookings;
