import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import Loading from "../components/Loading";
import { Bell, CheckCheck } from "lucide-react";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      const response = await API.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);

      setNotifications((current) =>
        current.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update notification");
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.patch("/notifications/read-all");

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update notifications");
    }
  };

  if (loading) return <Loading />;

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <Bell /> Notifications
          </h1>
          <p className="mt-2 text-gray-500">
            You have {unreadCount} unread notifications.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
          >
            <CheckCheck size={17} /> Mark all as read
          </button>
        )}
      </div>

      {error && (
        <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-600">{error}</p>
      )}

      <div className="mt-8 space-y-3">
        {notifications.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <Bell className="mx-auto text-gray-400" size={36} />
            <p className="mt-4 text-gray-500">No notifications yet.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification._id}
              className={`rounded-xl border p-5 ${
                notification.isRead ? "bg-white" : "border-blue-200 bg-blue-50"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-900">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>

                  {notification.item?._id && (
                    <Link
                      to={`/items/${notification.item._id}`}
                      className="mt-3 inline-block text-sm font-semibold text-blue-600"
                    >
                      View item
                    </Link>
                  )}
                </div>

                {!notification.isRead && (
                  <button
                    onClick={() => markAsRead(notification._id)}
                    className="shrink-0 text-sm font-medium text-blue-600 hover:underline"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
};

export default Notifications;