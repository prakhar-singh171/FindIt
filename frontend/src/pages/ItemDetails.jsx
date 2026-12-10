import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";
import { MapPin, CalendarDays, User } from "lucide-react";

const ItemDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [claimForm, setClaimForm] = useState({
    message: "",
    proofDetails: "",
  });
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await API.get(`/items/${id}`);
        setItem(response.data.item);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load item");
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const handleClaim = async (e) => {
    e.preventDefault();

    try {
      setClaiming(true);

      const response = await API.post(`/claims/${id}`, claimForm);

      alert(response.data.message || "Claim submitted successfully!");

      setClaimForm({ message: "", proofDetails: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Unable to submit claim");
    } finally {
      setClaiming(false);
    }
  };

  if (loading) return <Loading />;

  if (error || !item) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-16 text-center text-red-600">
        {error || "Item not found"}
      </div>
    );
  }

  const isOwner =
    user && item.postedBy?._id?.toString() === user.id?.toString();

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="grid gap-8 rounded-2xl border bg-white p-6 shadow-sm md:grid-cols-2">
        <img
          src={item.image || "https://placehold.co/600x400?text=No+Image"}
          alt={item.title}
          className="h-80 w-full rounded-xl object-cover"
        />

        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold capitalize text-blue-700">
              {item.type}
            </span>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm capitalize">
              {item.status}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold">{item.title}</h1>

          <p className="mt-4 leading-7 text-gray-600">
            {item.description}
          </p>

          <div className="mt-6 space-y-3 text-gray-600">
            <p>Category: {item.category}</p>

            <p className="flex items-center gap-2">
              <MapPin size={18} /> {item.location}
            </p>

            <p className="flex items-center gap-2">
              <CalendarDays size={18} />
              {new Date(item.date).toLocaleDateString()}
            </p>

            <p className="flex items-center gap-2">
              <User size={18} />
              Posted by: {item.postedBy?.name || "User"}
            </p>
          </div>
        </div>
      </div>

      {item.type === "found" && item.status === "active" && !isOwner && (
        <div className="mt-8 rounded-2xl border bg-white p-6">
          <h2 className="text-2xl font-bold">Claim This Item</h2>
          <p className="mt-2 text-gray-500">
            Explain why this item belongs to you. Do not disclose sensitive
            personal information unnecessarily.
          </p>

          {user ? (
            <form onSubmit={handleClaim} className="mt-5 space-y-4">
              <textarea
                required
                maxLength={1000}
                rows={3}
                value={claimForm.message}
                onChange={(e) =>
                  setClaimForm({ ...claimForm, message: e.target.value })
                }
                placeholder="Why do you believe this item belongs to you?"
                className="w-full rounded-lg border p-3"
              />

              <textarea
                required
                maxLength={1000}
                rows={3}
                value={claimForm.proofDetails}
                onChange={(e) =>
                  setClaimForm({
                    ...claimForm,
                    proofDetails: e.target.value,
                  })
                }
                placeholder="Provide identifying details to verify ownership..."
                className="w-full rounded-lg border p-3"
              />

              <button
                disabled={claiming}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {claiming ? "Submitting..." : "Submit Claim"}
              </button>
            </form>
          ) : (
            <p className="mt-5">
              <Link to="/login" className="font-semibold text-blue-600">
                Login
              </Link>{" "}
              to submit a claim.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ItemDetails;