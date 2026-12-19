import { useEffect, useState } from "react";
import { api } from "../services/api";
import {
    Package,
    Truck,
    ShoppingCart,
    AlertTriangle,
    Boxes,
    Wallet,
    AlertCircle,
} from 'lucide-react';

interface DashboardStats{
    totalProducts:number,
    totalSuppliers:number,
    totalPurchases:number,
    lowStockProducts:number,
    totalInventoryQuantity:number,
    totalPurchaseValue:number,
}

interface RecentPurchase{
    id:string;
    CreatedAt:string;
    totalAmount:number;
    supplier:{
        name:string;
    };
}

interface LowStockProduct{
    id:string;
    name:string;
    quantity:number;
    reorderLevel:number;
}


function Dashboard(){
    const [stats, setStats]=useState<DashboardStats|null>(null);
    const [loading,setLoading]=useState(true);
    const [error, setError]=useState('');
    const [recentPurchases, setRecentPurchases]=useState<RecentPurchase[]>([]);
    const [lowStockProducts, setLowStockProducts]=useState<LowStockProduct[]>([]);

    useEffect(()=> {
        async function fetchStats(){
            try{
                const [statsResponse, purchasesResponse, lowStockResponse]=
                await Promise.all([
                    api.get<DashboardStats>('/reports/dashboard'),
                    api.get<RecentPurchase[]>('/reports/recent-purchases'),
                    api.get<LowStockProduct[]>('/reports/low-stock'),
                ]);

                setStats(statsResponse.data);
                setRecentPurchases(purchasesResponse.data);
                setLowStockProducts(lowStockResponse.data);
            } catch{
                setError('Failed to load dashboard statistics.');
            } finally{
                setLoading(false);
            }
        }
        fetchStats();
    },[]);

    if (loading) {
        return<p>loading dashboard...</p>;
    }

    if (error) {
        return<p>{error}</p>;
    }

    if (!stats) {
        return<p>No dashboard data available.</p>;
    }

    const kpiCards=[
        {
            title:'Total Products',
            value:stats.totalProducts,
            icon:Package,
        },
        {
            title:'Total Suppliers',
            value:stats.totalSuppliers,
            icon:Truck,
        },
        {
            title:'Total Purchases',
            value:stats.totalPurchases,
            icon:ShoppingCart,
        },
        {
            title:'Low Stock Items',
            value:stats.lowStockProducts,
            icon:AlertTriangle,
        },
        {
            title:'Inventory Quantity',
            value:stats.totalInventoryQuantity,
            icon:Boxes,
        },
        {
            title:'Total Purchase Value',
            value:`Ksh ${Number(stats.totalPurchaseValue).toLocaleString()}`,
            icon:Wallet,
        },
    ];
    return(
       <div className="dashboard">
        <div className="dashboard-header">
            <div>
                <h1>Dashboard</h1>
                <p>Welcome to StockPilot. Here's your business overview.</p>
            </div>
        </div>

        <div className="kpi-grid">
            {kpiCards.map((card)=>{
                const Icon= card.icon;

                return(
                    <div className="kpi-card" key={card.title}>
                        <div className="kpi-card-top">
                            <span>{card.title}</span>
                            <div className="kpi-icon">
                                <Icon size={22}/>
                            </div>
                            </div>

                            <h2>{card.value}</h2>
                            </div>
                );
            })}
        </div>

        <div className="dashboard-sections">
            {/*Recent Purchases*/}
            <section className="dashboard-panel">
                <div className="panel-header">
                    <div>
                        <h2>Recent Purchases</h2>
                        <p>Your latest stock purchases</p>
                    </div>
                    <ShoppingCart size={20}/>
                </div>

                {recentPurchases.length===0?(
                    <p className="empty-message">No purchases recorded yet.</p>
                ):(
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentPurchases.map((purchase)=>(
                                    <tr key={purchase.id}>
                                        <td>{purchase.supplier.name}</td>
                                        <td>
                                            {new Date(purchase.CreatedAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            Ksh
                                            {Number(purchase.totalAmount).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
            {/*Low Stock Alerts*/}
            <section className="dashboard-panel">
                <div className="panel-header">
                    <div>
                        <h2>Low Stock Alerts</h2>
                        <p>Products that need restocking</p>
                    </div>
                    <AlertCircle size={20}/>
                </div>

                {lowStockProducts.length===0?(
                    <p className="empty-message">All products are sufficiently stocked.</p>
                ):(
                    <div className="low-stock-list">
                        {lowStockProducts.map((product)=>(
                            <div className="low-stock-item" key={product.id}>
                                <div>
                                    <h3>{product.name}</h3>
                                    <p>Reorder level:{product.reorderLevel}</p>
                                </div>

                                <span className="stock-quantity">
                                    {product.quantity} left
                                </span>
                                </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
       </div>
    );
}

export default Dashboard;