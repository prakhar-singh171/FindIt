import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const CreateItem = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Electronics",
    type: "lost",
    location: "",
    date: "",
  });

  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (image) {
        formData.append("image", image);
      }

      console.log(image)

      const response = await API.post("/items", formData);

      alert(response.data.message || "Item posted successfully!");
      navigate(`/items/${response.data.item._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="rounded-2xl border bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Report an Item</h1>
        <p className="mt-2 text-gray-500">
          Provide details to help someone find or return an item.
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-600">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block font-medium">Report Type</label>
            <div className="flex gap-4">
              {["lost", "found"].map((value) => (
                <label key={value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    value={value}
                    checked={form.type === value}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value })
                    }
                  />
                  <span className="capitalize">{value}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium">Item Title</label>
            <input
              required
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border p-3"
              placeholder="e.g. Black Leather Wallet"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Description</label>
            <textarea
              required
              maxLength={1000}
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full rounded-lg border p-3"
              placeholder="Describe the item and identifying features..."
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Category</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="w-full rounded-lg border p-3"
            >
              {[
                "Electronics",
                "Documents",
                "Accessories",
                "Clothing",
                "Bags",
                "Keys",
                "Others",
              ].map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">Location</label>
              <input
                required
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                className="w-full rounded-lg border p-3"
                placeholder="e.g. College Library"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Date Lost / Found
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium">Item Image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full rounded-lg border p-3"
            />
            <p className="mt-1 text-xs text-gray-500">
              JPG, PNG or WEBP. Maximum size: 5 MB.
            </p>
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateItem;