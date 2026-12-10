import { Link } from "react-router-dom";
import { MapPin, CalendarDays } from "lucide-react";

const ItemCard = ({ item }) => {
  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <Link to={`/items/${item._id}`}>
        <img
          src={
            item.image ||
            "https://placehold.co/600x400?text=No+Image"
          }
          alt={item.title}
          className="h-48 w-full object-cover"
        />
      </Link>

      <div className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              item.type === "lost"
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {item.type?.toUpperCase()}
          </span>

          <span className="text-xs text-gray-500">
            {item.category}
          </span>
        </div>

        <Link to={`/items/${item._id}`}>
          <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
            {item.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-gray-600">
          {item.description}
        </p>

        <div className="mt-4 space-y-2 text-sm text-gray-500">
          <p className="flex items-center gap-2">
            <MapPin size={16} />
            {item.location}
          </p>

          <p className="flex items-center gap-2">
            <CalendarDays size={16} />
            {item.date
              ? new Date(item.date).toLocaleDateString()
              : "Date not available"}
          </p>
        </div>

        <Link
          to={`/items/${item._id}`}
          className="mt-4 block rounded-lg bg-blue-600 py-2 text-center font-medium text-white hover:bg-blue-700"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default ItemCard;