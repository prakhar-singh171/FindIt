import { useEffect, useState } from "react";
import API from "../services/api";
import Loading from "../components/Loading";

const ReceivedClaims = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchClaims = async () => {
    try {
      const response = await API.get("/claims/received");
      setClaims(response.data.claims || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load received claims");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const reviewClaim = async (claimId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this claim?`)) {
      return;
    }

    try {
      await API.put(`/claims/${claimId}`, { status });
      await fetchClaims();
      alert(`Claim ${status} successfully`);
    } catch (err) {
      alert(err.response?.data?.message || "Unable to review claim");
    }
  };

  if (loading) return <Loading />;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-3xl font-bold">Received Claims</h1>
      <p className="mt-2 text-gray-500">
        Review ownership requests for the found items you posted.
      </p>

      {error && (
        <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-600">{error}</p>
      )}

      <div className="mt-8 space-y-5">
        {claims.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
            You haven't received any claims yet.
          </div>
        ) : (
          claims.map((claim) => (
            <div key={claim._id} className="rounded-xl border bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">
                    {claim.item?.title || "Item unavailable"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Claimant: {claim.claimedBy?.name || "Unknown user"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {claim.claimedBy?.email || ""}
                  </p>
                </div>

                <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold capitalize text-yellow-700">
                  {claim.status}
                </span>
              </div>

              <div className="mt-5 rounded-lg bg-gray-50 p-4">
                <p className="font-medium">Claim message</p>
                <p className="mt-1 text-sm text-gray-600">{claim.message}</p>

                <p className="mt-4 font-medium">Ownership proof details</p>
                <p className="mt-1 text-sm text-gray-600">
                  {claim.proofDetails}
                </p>
              </div>

              {claim.status === "pending" && (
                <div className="mt-5 flex gap-3">
                  <button
                    onClick={() => reviewClaim(claim._id, "approved")}
                    className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => reviewClaim(claim._id, "rejected")}
                    className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </main>
  );
};

export default ReceivedClaims;