
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Hotel, ArrowLeft } from "lucide-react";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

interface HotelData {
  id: number;
  name: string;
  location: string;
  price: number;
  rating: number;
  image: string | null;
  description: string | null;
}

const emptyForm = {
  name: "",
  location: "",
  price: "",
  rating: "4.0",
  image: "",
  description: "",
};

function HotelManagement() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [hotels, setHotels] = useState<HotelData[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    const initialize = async () => {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError || profile?.role !== "admin") {
        setError("Admin access is required.");
        setLoading(false);
        return;
      }

      setIsAdmin(true);
      await fetchHotels();
    };

    initialize();
  }, [user, isLoading, navigate]);

  const fetchHotels = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("hotels")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setHotels((data || []) as HotelData[]);
    }

    setLoading(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !form.name.trim() ||
      !form.location.trim() ||
      !form.price ||
      Number(form.price) < 0 ||
      Number(form.rating) < 0 ||
      Number(form.rating) > 5
    ) {
      setError("Please enter valid hotel information.");
      return;
    }

    setSaving(true);

    const hotelData = {
      name: form.name.trim(),
      location: form.location.trim(),
      price: Number(form.price),
      rating: Number(form.rating),
      image: form.image.trim() || null,
      description: form.description.trim() || null,
    };

    const result = editingId
      ? await supabase
          .from("hotels")
          .update(hotelData)
          .eq("id", editingId)
      : await supabase
          .from("hotels")
          .insert(hotelData);

    if (result.error) {
      setError(result.error.message);
    } else {
      setMessage(
        editingId
          ? "Hotel updated successfully!"
          : "Hotel added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);
      await fetchHotels();
    }

    setSaving(false);
  };

  const handleEdit = (hotel: HotelData) => {
    setEditingId(hotel.id);

    setForm({
      name: hotel.name,
      location: hotel.location,
      price: String(hotel.price),
      rating: String(hotel.rating),
      image: hotel.image || "",
      description: hotel.description || "",
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (hotel: HotelData) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${hotel.name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("hotels")
      .delete()
      .eq("id", hotel.id);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Hotel deleted successfully!");
      setHotels((current) =>
        current.filter((item) => item.id !== hotel.id)
      );

      if (editingId === hotel.id) {
        setEditingId(null);
        setForm(emptyForm);
      }
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
  };

  if (isLoading || loading) {
    return <p>Loading hotel management...</p>;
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
          <h1>Hotel Management</h1>
          <p>Add, edit and manage StayFinder hotels.</p>
        </section>

        <button
          className="manage-users-btn"
          onClick={() => navigate("/admin")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <section className="admin-bookings hotel-form-section">
          <h2>
            {editingId ? "Edit Hotel" : "Add New Hotel"}
          </h2>

          <form onSubmit={handleSubmit} className="hotel-management-form">
            <label>Hotel Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter hotel name"
              required
            />

            <label>Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Enter hotel location"
              required
            />

            <label>Price Per Night (Rs.)</label>
            <input
              type="number"
              name="price"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="Enter price"
              required
            />

            <label>Rating (0–5)</label>
            <input
              type="number"
              name="rating"
              min="0"
              max="5"
              step="0.1"
              value={form.rating}
              onChange={handleChange}
              required
            />

            <label>Image URL</label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="Paste hotel image URL"
            />

            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter hotel description"
              rows={4}
            />

            {error && (
              <p className="admin-error">{error}</p>
            )}

            {message && (
              <p className="hotel-success">{message}</p>
            )}

            <div className="hotel-form-actions">
              <button
                type="submit"
                disabled={saving}
                className="hotel-save-btn"
              >
                <Plus size={18} />
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Hotel"
                    : "Add Hotel"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="hotel-cancel-btn"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="admin-bookings">
          <h2>
            <Hotel size={22} /> All Hotels ({hotels.length})
          </h2>

          {hotels.length === 0 ? (
            <p>No hotels found.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {hotels.map((hotel) => (
                    <tr key={hotel.id}>
                      <td>{hotel.name}</td>
                      <td>{hotel.location}</td>
                      <td>
                        Rs. {Number(hotel.price).toLocaleString("en-PK")}
                      </td>
                      <td>{hotel.rating} / 5</td>
                      <td>
                        <div className="admin-actions">
                          <button onClick={() => handleEdit(hotel)}>
                            <Pencil size={15} /> Edit
                          </button>

                          <button onClick={() => handleDelete(hotel)}>
                            <Trash2 size={15} /> Delete
                          </button>
                        </div>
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

export default HotelManagement;
