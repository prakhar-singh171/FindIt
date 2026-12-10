import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, PlusCircle, Package, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium ${
      isActive ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          FindIt<span className="text-gray-900">.</span>
        </Link>

        <div className="flex items-center gap-5">
          <NavLink to="/" className={linkClass}>Home</NavLink>

          {user ? (
            <>
              <NavLink to="/create-item" className={linkClass}>
                <span className="flex items-center gap-1">
                  <PlusCircle size={17} /> Report Item
                </span>
              </NavLink>

              <NavLink to="/my-items" className={linkClass}>
                <span className="flex items-center gap-1">
                  <Package size={17} /> My Items
                </span>
              </NavLink>

              <NavLink to="/notifications" className={linkClass}>
                <Bell size={18} />
              </NavLink>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm hover:bg-gray-200"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600">
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      {user && (
        <div className="border-t bg-gray-50">
          <div className="mx-auto flex max-w-7xl gap-5 overflow-x-auto px-5 py-2 text-sm">
            <Link to="/my-claims" className="text-gray-600 hover:text-blue-600">
              My Claims
            </Link>
            <Link to="/received-claims" className="text-gray-600 hover:text-blue-600">
              Received Claims
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;