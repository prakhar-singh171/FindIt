import { useEffect, useState } from "react";
import API from "../services/api";
import Loading from "../components/Loading";
import { Link } from "react-router-dom";

const MyClaims = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const response = await API.get("/claims/my");
        setClaims(response.data.claims || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load claims");
      } finally {
        setLoading(false);
      }
    };

    fetchClaims();
  }, []);

  if (loading) return <Loading />;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-3xl font-bold">My Claims</h1>
      <p className="mt-2 text-gray-500">
        Track the claims you have submitted.
      </p>

      {error && (
        <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-600">{error}</p>
      )}

      <div className="mt-8 space-y-4">
        {claims.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
            You haven't submitted any claims yet.
          </div>
        ) : (
          claims.map((claim) => (
            <div
              key={claim._id}
              className="flex flex-col gap-4 rounded-xl border bg-white p-5 sm:flex-row sm:items-center"
            >
              <img
                src={
                  claim.item?.image ||
                  "https://placehold.co/120x100?text=No+Image"
                }
                alt={claim.item?.title || "Item"}
                className="h-24 w-full rounded-lg object-cover sm:w-28"
              />

              <div className="flex-1">
                <h2 className="text-lg font-semibold">
                  {claim.item?.title || "Item unavailable"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Submitted: {new Date(claim.createdAt).toLocaleDateString()}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  {claim.message}
                </p>

                {claim.item?._id && (
                  <Link
                    to={`/items/${claim.item._id}`}
                    className="mt-2 inline-block text-sm font-medium text-blue-600"
                  >
                    View item
                  </Link>
                )}
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1 text-sm font-semibold capitalize ${
                  claim.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : claim.status === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {claim.status}
              </span>
            </div>
          ))
        )}
      </div>
    </main>
  );
};

export default MyClaims;