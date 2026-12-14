import { Routes, Route } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomDetails from './pages/RoomDetails';
import Booking from './pages/Booking';
import FoodMenu from './pages/FoodMenu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import BookingHistory from './pages/BookingHistory';
import PaymentCallback from './pages/PaymentCallback';
import NotFound from './pages/NotFound';
import Dashboard from './pages/admin/Dashboard';
import AdminRooms from './pages/admin/Rooms';
import AdminBookings from './pages/admin/Bookings';
import AdminFood from './pages/admin/FoodMenu';
import AdminFoodOrders from './pages/admin/FoodOrders';
import AdminCustomers from './pages/admin/Customers';
import AdminPayments from './pages/admin/Payments';

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/:id" element={<RoomDetails />} />
        <Route path="booking/:roomId" element={guard(<Booking />)} />
        <Route path="food" element={<FoodMenu />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={guard(<Checkout />)} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="account" element={guard(<BookingHistory />)} />
        <Route path="payment/callback" element={guard(<PaymentCallback />)} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<ProtectedRoute admin><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="rooms" element={<AdminRooms />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="food" element={<AdminFood />} />
        <Route path="orders" element={<AdminFoodOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="payments" element={<AdminPayments />} />
      </Route>
    </Routes>
  );
}
