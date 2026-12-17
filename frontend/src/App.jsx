import { BrowserRouter, Routes, Route } from 'react-router-dom';

// public pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import ForgotPassword from './pages/ForgotPassword';
import NewPassword from './pages/NewPassword';
import Navbar from './pages/Navbar';
import PageNotFound from './pages/PageNotFound';

// admin pages
import ProtectedRoute from './pages/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import AdminServices from './pages/AdminServices';
import AddService from './pages/AddService';
import EditService from './pages/EditService';
import AdminStaff from './pages/AdminStaff';
import AdminAppointments from './pages/AdminAppointments';
import AdminCustomers from './pages/AdminCustomers';

// customer pages
import UserProtectedRoute from './pages/User/UserProtectedRoute';
import UserDashboard from './pages/User/UserDashboard';
import UserServices from './pages/User/UserServices';
import BookAppointment from './pages/User/BookAppointment';
import MyAppointments from './pages/User/MyAppointments';
import Payment from './pages/User/Payment';

function App() {
  const admin = (page) => <ProtectedRoute>{page}</ProtectedRoute>;
  const user = (page) => <UserProtectedRoute>{page}</UserProtectedRoute>;

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/new-password" element={<NewPassword />} />

        {/* ADMIN */}
        <Route path="/dashboard" element={admin(<Dashboard />)} />
        <Route path="/admin-services" element={admin(<AdminServices />)} />
        <Route path="/add-service" element={admin(<AddService />)} />
        <Route path="/edit-service/:id" element={admin(<EditService />)} />
        <Route path="/admin-staff" element={admin(<AdminStaff />)} />
        <Route path="/admin-appointments" element={admin(<AdminAppointments />)} />
        <Route path="/admin-customers" element={admin(<AdminCustomers />)} />

        {/* CUSTOMER */}
        <Route path="/user-dashboard" element={user(<UserDashboard />)} />
        <Route path="/services" element={user(<UserServices />)} />
        <Route path="/book/:serviceid" element={user(<BookAppointment />)} />
        <Route path="/my-appointments" element={user(<MyAppointments />)} />
        <Route path="/payment/:appointmentid" element={user(<Payment />)} />

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
