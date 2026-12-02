
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { Search, SlidersHorizontal } from "lucide-react";

import Navbar from "../components/Navbar";
import HotelCard from "../components/HotelCard";
import type { Hotel } from "../data/hotels";
import { supabase } from "../lib/supabase";

function Hotels() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [sort, setSort] = useState("default");

  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guests = searchParams.get("guests") || "2";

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

  // Update search when URL changes
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  // Search and sorting
  const filteredHotels = useMemo(() => {
    return hotels
      .filter((hotel) =>
        `${hotel.name} ${hotel.location}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
      .sort((a, b) => {
        if (sort === "low") return a.price - b.price;
        if (sort === "high") return b.price - a.price;
        if (sort === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [hotels, search, sort]);

  // Update URL when user searches
  const handleSearch = () => {
    const params = new URLSearchParams(searchParams);

    if (search.trim()) {
      params.set("search", search.trim());
    } else {
      params.delete("search");
    }

    setSearchParams(params);
  };

  return (
    <>
      <Navbar />

      <main className="hotels-page">
        <section className="hotels-page-header">
          <span className="section-tag">
            FIND YOUR PERFECT STAY
          </span>

          <h1>Explore All Hotels</h1>

          <p>
            Discover and compare hotels for your next journey.
          </p>
        </section>

        {/* Search and Sorting */}
        <section className="hotel-filters">
          <div className="hotel-search-input">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search hotel or destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />

            <button
              type="button"
              className="search-btn"
              onClick={handleSearch}
            >
              Search
            </button>
          </div>

          <div className="hotel-sort">
            <SlidersHorizontal size={19} />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="default">Sort By</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="rating">Highest Rating</option>
            </select>
          </div>
        </section>

        {/* Search Details */}
        {(checkIn || checkOut || search || guests !== "2") && (
          <div className="search-summary">
            {search && <span>Destination: {search}</span>}
            {checkIn && <span>Check-in: {checkIn}</span>}
            {checkOut && <span>Check-out: {checkOut}</span>}
            <span>Guests: {guests}</span>
          </div>
        )}

        {/* Hotels */}
        <section className="all-hotels-section">
          <div className="all-hotels-heading">
            <h2>Available Hotels</h2>

            <span>{filteredHotels.length} Hotels Found</span>
          </div>

          {loading ? (
            <p>Loading hotels...</p>
          ) : error ? (
            <div className="empty-hotels">
              <h3>Unable to Load Hotels</h3>
              <p>{error}</p>
            </div>
          ) : filteredHotels.length > 0 ? (
            <div className="hotel-grid">
              {filteredHotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                />
              ))}
            </div>
          ) : (
            <div className="empty-hotels">
              <h3>No Hotels Found</h3>
              <p>
                Try searching with a different hotel name or city.
              </p>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default Hotels;
