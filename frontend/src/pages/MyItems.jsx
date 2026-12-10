import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import ItemCard from "../components/ItemCard";
import Loading from "../components/Loading";

const MyItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyItems = async () => {
    try {
      const response = await API.get("/items/my");
      setItems(response.data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyItems();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/items/${id}`);
      setItems((current) => current.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete item");
    }
  };

  if (loading) return <Loading />;

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Items</h1>
          <p className="mt-2 text-gray-500">
            Manage the items you have reported.
          </p>
        </div>

        <Link
          to="/create-item"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          + Report Item
        </Link>
      </div>

      {error && (
        <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">{error}</p>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border bg-white py-16 text-center">
          <h2 className="text-xl font-semibold">You haven't posted anything yet</h2>
          <p className="mt-2 text-gray-500">
            Create your first lost or found item report.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id}>
              <ItemCard item={item} />

              <div className="mt-2 flex gap-2">
                <Link
                  to={`/items/${item._id}`}
                  className="flex-1 rounded-lg border py-2 text-center text-sm hover:bg-gray-50"
                >
                  View
                </Link>

                <button
                  onClick={() => handleDelete(item._id)}
                  className="flex-1 rounded-lg bg-red-50 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyItems;