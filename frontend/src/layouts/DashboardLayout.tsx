import {NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    LayoutDashboard,
    Package,
    Warehouse,
    Truck,
    ShoppingCart,
    Users,
    BarChart3,
    ClipboardList,
    LogOut
} from 'lucide-react';

function DashboardLayout(){
    const {logout}=useAuth();
    const navigate=useNavigate();

    function handleLogout(){
        logout();
        navigate('/login',{replace:true});
    }

    return(
        <div className="app-layout">
            <aside className="sidebar">
                <div className="brand">
                    <h2>StockPilot</h2>
                    <span>Inventory Management</span>
                </div>

                <nav>
                    <NavLink to="/">
                    <LayoutDashboard size={20}/>
                    Dashboard
                    </NavLink>

                    <NavLink to="/products">
                    <Package size={20}/>
                    Products
                    </NavLink>

                    <NavLink to="/inventory">
                    <Warehouse size={20}/>
                    Inventory
                    </NavLink>

                    <NavLink to="/suppliers">
                    <Truck size={20}/>
                    Suppliers
                    </NavLink>

                    <NavLink to="/purchases">
                    <ShoppingCart size={20}/>
                    Purchases
                    </NavLink>

                    <NavLink to="/users">
                    <Users size={20}/>
                    Users
                    </NavLink>

                    <NavLink to="/reports">
                    <BarChart3 size={20}/>
                    Reports
                    </NavLink>

                    <NavLink to="/audit-logs">
                    <ClipboardList size={20}/>
                    Audit Logs
                    </NavLink>
                </nav>

                <div className="sidebar-bottom">
                    <button className="logout-button" onClick={handleLogout}>
                        <LogOut size={20}/>
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet/>
            </main>
        </div>
    );
}

export default DashboardLayout;