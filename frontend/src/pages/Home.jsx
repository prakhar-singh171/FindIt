import { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import API from "../services/api";
import ItemCard from "../components/ItemCard";
import Loading from "../components/Loading";

const Home = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState("");

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/items", {
        params: {
          search,
          type,
          category,
          location,
          page,
          limit: 9,
        },
      });

      setItems(response.data.items || []);
      setPages(response.data.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchItems();
  };

  const clearFilters = () => {
    setSearch("");
    setType("");
    setCategory("");
    setLocation("");
    setPage(1);
    setTimeout(() => fetchItems(), 0);
  };

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-16 text-white">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-4xl font-bold md:text-5xl">
            Lost Something? Find It Here.
          </h1>

          <p className="mt-4 text-blue-100">
            A community platform to report lost belongings and reunite
            people with their valuable items.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-2xl overflow-hidden rounded-xl bg-white"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wallet, phone, ID card..."
              className="min-w-0 flex-1 px-4 py-4 text-gray-900 outline-none"
            />

            <button className="flex items-center gap-2 bg-gray-900 px-6 text-white hover:bg-gray-800">
              <Search size={18} />
              Search
            </button>
          </form>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Browse Items
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Explore recently reported lost and found items.
            </p>
          </div>

          <SlidersHorizontal className="text-gray-500" />
        </div>

        <form
          onSubmit={handleSearch}
          className="mb-8 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border p-3"
          >
            <option value="">All items</option>
            <option value="lost">Lost items</option>
            <option value="found">Found items</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border p-3"
          >
            <option value="">All categories</option>
            {[
              "Electronics",
              "Documents",
              "Accessories",
              "Clothing",
              "Bags",
              "Keys",
              "Others",
            ].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>

          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by location"
            className="rounded-lg border p-3"
          />

          <div className="flex gap-2">
            <button className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-white hover:bg-blue-700">
              Apply
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border px-3"
            >
              Clear
            </button>
          </div>
        </form>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>
        ) : items.length === 0 ? (
          <div className="rounded-xl border bg-white py-16 text-center">
            <h3 className="text-xl font-semibold">No items found</h3>
            <p className="mt-2 text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {page} of {pages}
              </span>

              <button
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Home;