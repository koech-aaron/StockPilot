import { BrowserRouter,Routes, Route } from "react-router-dom"
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import { AuthProvider } from "./context/AuthContext";
import Login from './pages/Login';
import ProtectedRoute from "./components/ProtectedRoute";
import Products from './pages/Products';
import ProductDetails from "./pages/ProductDetails";
import Inventory from "./pages/Inventory";
import Suppliers from "./pages/Suppliers";
import Purchases from "./pages/Purchases";
import Users from "./pages/Users";
import Reports from "./pages/Reports";
import AuditLogs from "./pages/AuditLogs";

function App() {
  return (
    <AuthProvider>
    <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login/>}/>
      <Route element={<ProtectedRoute/>}>
      <Route path="/" element={<DashboardLayout/>}>
      <Route index element={<Dashboard/>}/>
      <Route path="products" element={<Products/>}/>
      <Route path="products/:id" element={<ProductDetails/>}/>
      <Route path="/inventory" element={<Inventory/>}/>
      <Route path="/suppliers" element={<Suppliers/>}/>
      <Route path="/purchases" element={<Purchases/>}/>
      <Route path="/users" element={<Users/>}/>
      <Route path="/reports" element={<Reports/>}/>
      <Route path="/audit-logs" element={<AuditLogs/>}/>
      </Route>
      </Route>
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
