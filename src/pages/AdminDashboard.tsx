
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  Wallet,
  Users,
  Hotel,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

interface Booking {
  id: string;
  user_id: string;
  hotel_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
}

function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    const loadDashboard = async () => {
      setLoadingBookings(true);
      setError("");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        setError("Profile Error: " + profileError.message);
        setIsAdmin(false);
        setLoadingBookings(false);
        return;
      }

      if (profile?.role !== "admin") {
        setError("You are not authorized to access this dashboard.");
        setIsAdmin(false);
        setLoadingBookings(false);
        return;
      }

      setIsAdmin(true);

      const { data, error: bookingError } = await supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });

      if (bookingError) {
        setError("Booking Error: " + bookingError.message);
      } else {
        setBookings((data || []) as Booking[]);
      }

      setLoadingBookings(false);
    };

    loadDashboard();
  }, [user, isLoading, navigate]);

  const updateStatus = async (
    bookingId: string,
    status: "confirmed" | "cancelled"
  ) => {
    const { error } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", bookingId);

    if (error) {
      setError(error.message);
      return;
    }

    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status }
          : booking
      )
    );
  };

  const pending = bookings.filter(
    (b) => b.status === "pending"
  ).length;

  const confirmed = bookings.filter(
    (b) => b.status === "confirmed"
  ).length;

  const cancelled = bookings.filter(
    (b) => b.status === "cancelled"
  ).length;

  const totalRevenue = bookings
    .filter((booking) => booking.status === "confirmed")
    .reduce(
      (total, booking) =>
        total + Number(booking.total_price),
      0
    );

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = booking.hotel_name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (isLoading || loadingBookings) {
    return <p>Loading dashboard...</p>;
  }

  if (!isAdmin) {
    return (
      <>
        <Navbar />
        <main className="admin-page">
          <h2>Access Denied</h2>
          <p>{error || "Admin access is required."}</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="admin-page">
        <section className="admin-header">
          <span>ADMIN PANEL</span>
          <h1>Dashboard Overview</h1>
          <p>Manage and monitor StayFinder bookings.</p>
        </section>

        {error && (
          <p className="admin-error">{error}</p>
        )}

        {/* Admin Management Buttons */}
        <div className="admin-management-buttons">
          <button
            className="manage-users-btn"
            onClick={() => navigate("/admin/users")}
          >
            <Users size={18} />
            Manage Users
          </button>

          <button
            className="manage-hotels-btn"
            onClick={() => navigate("/admin/hotels")}
          >
            <Hotel size={18} />
            Manage Hotels
          </button>
        </div>

        {/* Dashboard Statistics */}
        <section className="admin-stats">
          <div className="admin-stat-card">
            <CalendarDays />
            <h3>Total Bookings</h3>
            <strong>{bookings.length}</strong>
          </div>

          <div className="admin-stat-card">
            <Clock />
            <h3>Pending</h3>
            <strong>{pending}</strong>
          </div>

          <div className="admin-stat-card">
            <CheckCircle />
            <h3>Confirmed</h3>
            <strong>{confirmed}</strong>
          </div>

          <div className="admin-stat-card">
            <XCircle />
            <h3>Cancelled</h3>
            <strong>{cancelled}</strong>
          </div>

          <div className="admin-stat-card">
            <Wallet />
            <h3>Confirmed Booking Value</h3>
            <strong>
              Rs. {totalRevenue.toLocaleString("en-PK")}
            </strong>
          </div>
        </section>

        {/* Bookings Management */}
        <section className="admin-bookings">
          <h2>All Bookings</h2>

          <div className="admin-filters">
            <input
              type="text"
              placeholder="Search hotel..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Bookings</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {filteredBookings.length === 0 ? (
            <p>No matching bookings found.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Hotel</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Guests</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.hotel_name}</td>
                      <td>{booking.check_in}</td>
                      <td>{booking.check_out}</td>
                      <td>{booking.guests}</td>
                      <td>
                        Rs. {Number(
                          booking.total_price
                        ).toLocaleString("en-PK")}
                      </td>
                      <td>{booking.status}</td>
                      <td>
                        {booking.status === "pending" ? (
                          <div className="admin-actions">
                            <button
                              onClick={() =>
                                updateStatus(booking.id, "confirmed")
                              }
                            >
                              Confirm
                            </button>

                            <button
                              onClick={() =>
                                updateStatus(booking.id, "cancelled")
                              }
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default AdminDashboard;
