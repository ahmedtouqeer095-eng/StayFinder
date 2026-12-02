
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, ShieldCheck, User } from "lucide-react";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

interface Profile {
  id: string;
  full_name: string | null;
  role: "admin" | "user";
}

function UsersManagement() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    const loadUsers = async () => {
      setLoading(true);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.role !== "admin") {
        setError("You are not authorized to access this page.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setUsers((data || []) as Profile[]);
      }

      setLoading(false);
    };

    loadUsers();
  }, [user, isLoading, navigate]);

  if (isLoading || loading) {
    return <p>Loading users...</p>;
  }

  return (
    <>
      <Navbar />

      <main className="admin-page">
        <section className="admin-header">
          <span>ADMIN PANEL</span>
          <h1>Users Management</h1>
          <p>View all registered StayFinder users.</p>
        </section>

        {error && <p className="admin-error">{error}</p>}

        {!error && (
          <>
            <section className="admin-stats">
              <div className="admin-stat-card">
                <Users />
                <h3>Total Users</h3>
                <strong>{users.length}</strong>
              </div>

              <div className="admin-stat-card">
                <ShieldCheck />
                <h3>Admins</h3>
                <strong>
                  {users.filter((u) => u.role === "admin").length}
                </strong>
              </div>

              <div className="admin-stat-card">
                <User />
                <h3>Regular Users</h3>
                <strong>
                  {users.filter((u) => u.role === "user").length}
                </strong>
              </div>
            </section>

            <section className="admin-bookings">
              <h2>Registered Users</h2>

              {users.length === 0 ? (
                <p>No users found.</p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                      </tr>
                    </thead>

                    <tbody>
                      {users.map((profile) => (
                        <tr key={profile.id}>
                          <td>
                            {profile.full_name || "No name"}
                          </td>
                          <td>
                            {profile.id === user?.id
                              ? user.email
                              : "—"}
                          </td>
                          <td>{profile.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}

export default UsersManagement;
