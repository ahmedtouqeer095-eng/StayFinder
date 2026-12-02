
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  CalendarDays,
  Users,
  ShieldCheck,
  Headphones,
  Award,
} from "lucide-react";

import Navbar from "../components/Navbar";
import HotelCard from "../components/HotelCard";
import type { Hotel } from "../data/hotels";
import { supabase } from "../lib/supabase";

function Home() {
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [destination, setDestination] = useState("");
  const [guests, setGuests] = useState("2");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  // Fetch hotels from Supabase
  useEffect(() => {
    const fetchHotels = async () => {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("hotels")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setHotels((data || []) as Hotel[]);
      }

      setLoading(false);
    };

    fetchHotels();
  }, []);

  // Filter hotels by destination
  const filteredHotels = hotels.filter((hotel) =>
    hotel.location.toLowerCase().includes(destination.toLowerCase()) ||
    hotel.name.toLowerCase().includes(destination.toLowerCase())
  );

  const handleSearch = () => {
    if (!destination.trim()) {
      alert("Please enter your destination.");
      return;
    }

    if (!checkIn || !checkOut) {
      alert("Please select both check-in and check-out dates.");
      return;
    }

    if (checkIn < today) {
      alert("Check-in date cannot be in the past.");
      return;
    }

    if (checkOut <= checkIn) {
      alert("Check-out date must be after check-in date.");
      return;
    }

    const params = new URLSearchParams({
      search: destination.trim(),
      checkIn,
      checkOut,
      guests,
    });

    navigate(`/hotels?${params.toString()}`);
  };

  return (
    <>
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-overlay">
            <div className="hero-content">
              <span className="hero-tag">
                YOUR JOURNEY STARTS HERE
              </span>

              <h1>
                Find Your Perfect
                <br />
                <span>Place to Stay.</span>
              </h1>

              <p>
                Discover amazing hotels, unforgettable experiences
                and comfortable stays at the best prices.
              </p>

              {/* Search Box */}
              <div className="search-box">
                <div className="search-field">
                  <MapPin size={21} />

                  <div>
                    <label>Destination</label>

                    <input
                      type="text"
                      placeholder="Where are you going?"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                    />
                  </div>
                </div>

                <div className="search-field">
                  <CalendarDays size={21} />

                  <div>
                    <label>Check-in</label>

                    <input
                      type="date"
                      min={today}
                      value={checkIn}
                      onChange={(e) => {
                        setCheckIn(e.target.value);

                        if (checkOut && e.target.value >= checkOut) {
                          setCheckOut("");
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="search-field">
                  <CalendarDays size={21} />

                  <div>
                    <label>Check-out</label>

                    <input
                      type="date"
                      min={checkIn || today}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      disabled={!checkIn}
                    />
                  </div>
                </div>

                <div className="search-field">
                  <Users size={21} />

                  <div>
                    <label>Guests</label>

                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="5">5+ Guests</option>
                    </select>
                  </div>
                </div>

                <button
                  className="search-btn"
                  type="button"
                  onClick={handleSearch}
                >
                  <Search size={19} />
                  Search
                </button>
              </div>

              <div className="hero-trust">
                <span>✓ Best Price Guarantee</span>
                <span>✓ Easy Booking</span>
                <span>✓ Trusted Hotels</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section">
          <div className="feature-item">
            <ShieldCheck size={30} />
            <div>
              <h3>Secure Booking</h3>
              <p>Your information stays protected.</p>
            </div>
          </div>

          <div className="feature-item">
            <Award size={30} />
            <div>
              <h3>Best Hotels</h3>
              <p>Discover quality stays.</p>
            </div>
          </div>

          <div className="feature-item">
            <Headphones size={30} />
            <div>
              <h3>24/7 Support</h3>
              <p>We are here to help you.</p>
            </div>
          </div>
        </section>

        {/* Hotels Section */}
        <section className="hotels-section" id="featured-hotels">
          <div className="section-heading">
            <div>
              <span className="section-tag">
                EXPLORE OUR COLLECTION
              </span>

              <h2>Featured Hotels</h2>

              <p>
                Discover comfortable stays for your next journey.
              </p>
            </div>

            <span className="hotel-count">
              {loading ? "Loading..." : `${filteredHotels.length} Hotels Found`}
            </span>
          </div>

          <div className="hotel-grid">
            {loading ? (
              <p>Loading hotels...</p>
            ) : error ? (
              <p className="no-hotels">{error}</p>
            ) : filteredHotels.length > 0 ? (
              filteredHotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))
            ) : (
              <p className="no-hotels">
                No hotels found. Try another destination.
              </p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default Home;
