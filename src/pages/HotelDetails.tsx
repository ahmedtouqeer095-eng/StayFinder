
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Star } from "lucide-react";

import Navbar from "../components/Navbar";
import type { Hotel } from "../data/hotels";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch selected hotel from Supabase
  useEffect(() => {
    const fetchHotel = async () => {
      if (!id || !/^\d+$/.test(id)) {
        setFetchError("Invalid hotel ID.");
        setFetching(false);
        return;
      }

      setFetching(true);
      setFetchError("");

      const { data, error } = await supabase
        .from("hotels")
        .select("*")
        .eq("id", Number(id))
        .maybeSingle();

      if (error) {
        setFetchError(error.message);
      } else if (!data) {
        setFetchError("Hotel Not Found");
      } else {
        setHotel(data as Hotel);
      }

      setFetching(false);
    };

    fetchHotel();
  }, [id]);

  // Calculate total nights
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;

    const difference =
      new Date(checkOut + "T00:00:00Z").getTime() -
      new Date(checkIn + "T00:00:00Z").getTime();

    return difference / (1000 * 60 * 60 * 24);
  };

  const nights = calculateNights();
  const totalPrice = nights * Number(hotel?.price || 0);

  // Handle booking
  const handleBooking = async () => {
    setMessage("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (!hotel) {
      setMessage("Hotel information is unavailable.");
      return;
    }

    if (!checkIn || !checkOut || nights <= 0 || !Number.isInteger(nights)) {
      setMessage("Please select valid check-in and check-out dates.");
      return;
    }

    if (checkIn < today) {
      setMessage("Check-in date cannot be in the past.");
      return;
    }

    if (checkOut <= checkIn) {
      setMessage("Check-out must be after check-in.");
      return;
    }

    const guestCount = Number(guests);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 5
    ) {
      setMessage("Please select between 1 and 5 guests.");
      return;
    }

    if (
      !Number.isFinite(totalPrice) ||
      totalPrice <= 0 ||
      !Number.isFinite(Number(hotel.price)) ||
      Number(hotel.price) <= 0
    ) {
      setMessage("Invalid booking price.");
      return;
    }

    try {
      setLoading(true);

      const { data: newBooking, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          hotel_id: hotel.id,
          hotel_name: hotel.name,
          check_in: checkIn,
          check_out: checkOut,
          guests: guestCount,
          total_price: totalPrice,
          status: "pending",
        })
        .select("id")
        .single();

      if (error) {
        setMessage(error.message);
        return;
      }

      navigate(`/payment/${newBooking.id}`);
    } catch (error) {
      console.error("Booking error:", error);
      setMessage("Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <Navbar />
        <main className="hotels-page">
          <p>Loading hotel details...</p>
        </main>
      </>
    );
  }

  if (fetchError || !hotel) {
    return (
      <>
        <Navbar />
        <main className="hotels-page">
          <section className="hotel-details-container">
            <div className="empty-hotels">
              <h2>{fetchError || "Hotel Not Found"}</h2>
              <button
                type="button"
                onClick={() => navigate("/hotels")}
              >
                Back to Hotels
              </button>
            </div>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="hotels-page">
        <section className="hotel-details-container">
          <img
            src={hotel.image || ""}
            alt={hotel.name}
            className="hotel-details-image"
          />

          <div className="hotel-details-info">
            <h1>{hotel.name}</h1>

            <div className="hotel-details-meta">
              <span>
                <MapPin size={17} /> {hotel.location}
              </span>

              <span>
                <Star size={17} /> {hotel.rating} / 5
              </span>
            </div>

            <p className="hotel-details-description">
              {hotel.description}
            </p>

            <h2 className="hotel-details-price">
              Rs. {Number(hotel.price).toLocaleString()} / night
            </h2>
          </div>

          <div className="hotel-booking-card">
            <h2>Book Your Stay</h2>

            <label>Check-in</label>
            <input
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);

                if (checkOut && checkOut <= e.target.value) {
                  setCheckOut("");
                }

                setMessage("");
              }}
            />

            <label>Check-out</label>
            <input
              type="date"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setMessage("");
              }}
              disabled={!checkIn}
            />

            <label>Guests</label>
            <select
              value={guests}
              onChange={(e) => {
                setGuests(e.target.value);
                setMessage("");
              }}
            >
              <option value="1">1 Guest</option>
              <option value="2">2 Guests</option>
              <option value="3">3 Guests</option>
              <option value="4">4 Guests</option>
              <option value="5">5 Guests</option>
            </select>

            {nights > 0 && (
              <div className="hotel-booking-total">
                <p>Nights: {nights}</p>
                <h3>
                  Total: Rs. {totalPrice.toLocaleString()}
                </h3>
              </div>
            )}

            {message && (
              <p className="hotel-booking-message">{message}</p>
            )}

            <button
              type="button"
              onClick={handleBooking}
              disabled={loading}
            >
              {loading ? "Processing..." : "Proceed to Payment"}
            </button>
          </div>
        </section>
      </main>
    </>
  );
}

export default HotelDetails;
