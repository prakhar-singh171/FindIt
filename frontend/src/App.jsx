import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ItemDetails from "./pages/ItemDetails";
import CreateItem from "./pages/CreateItem";
import MyItems from "./pages/MyItems";
import MyClaims from "./pages/MyClaims";
import ReceivedClaims from "./pages/ReceivedClaims";
import Notifications from "./pages/Notifications";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />

          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route path="/items/:id" element={<ItemDetails />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/create-item" element={<CreateItem />} />
                <Route path="/my-items" element={<MyItems />} />
                <Route path="/my-claims" element={<MyClaims />} />
                <Route path="/received-claims" element={<ReceivedClaims />} />
                <Route path="/notifications" element={<Notifications />} />
              </Route>

              <Route
                path="*"
                element={
                  <div className="py-20 text-center">
                    <h1 className="text-3xl font-bold">404 - Page Not Found</h1>
                  </div>
                }
              />
            </Routes>
          </div>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;