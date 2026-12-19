import { useEffect, useState } from "react";
import { api } from "../services/api";
import './Reports.css';

interface DashboardStats{
    totalProducts:number;
    totalSuppliers:number;
    totalPurchases:number;
    lowStockProducts:number;
    totalInventoryQuantity:number;
    totalPurchaseValue:number;
}

interface lowStockProduct{
    id:string;
    name:string;
    sku:string;
    quantity:number;
    reorderLevel:number;
}

interface RecentPurchase{
    id:string;
    CreatedAt:string;
    totalAmount:number|string;
    supplier:{name:string};
    items:{id:string; product:{name:string};
    quantity:number
}[];
}

interface StockMovement{
    id:string;
    type:string;
    quantity:number;
    CreatedAt:string;
    product:{name:string};
}

function Reports(){
    const [stats, setStats]=useState<DashboardStats|null>(null);
    const [lowStock, setLowStock]=useState<lowStockProduct[]>([]);
    const [recentPurchases, setRecentPurchases]=useState<RecentPurchase[]>([]);
    const [recentMovements, setRecentMovements]=useState<StockMovement[]>([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');

    useEffect(()=>{
        const fetchReports=async()=>{
            try{
                setLoading(true);
                setError('');

                const [
                    dashboardResponse,
                    lowStockResponse,
                    purchasesResponse,
                    movementsResponse,
                ]= await Promise.all([
                    api.get<DashboardStats>('/reports/dashboard'),
                    api.get<lowStockProduct[]>('/reports/low-stock'),
                    api.get<RecentPurchase[]>('/reports/recent-purchases'),
                    api.get<StockMovement[]>('/reports/recent-stock-movements'),
                ]);
                setStats(dashboardResponse.data);
                setLowStock(lowStockResponse.data);
                setRecentPurchases(purchasesResponse.data);
                setRecentMovements(movementsResponse.data);
            } catch (err:any){
                setError(err.response?.data?.message||'Failed to load Reports. Please try again.');
            } finally{
                setLoading(false);
            }
        };

        fetchReports();
    },[]);
     const formatMoney=(amount:number|string)=>`Ksh ${(Number(amount).toLocaleString('en-KE',{
        minimumFractionDigits:2,
        maximumFractionDigits:2,
     }))}`;

     const formatDate=(date:string)=> new Date(date).toLocaleDateString('en-KE',{
        day:'numeric',
        month:'short',
        year:'numeric',
     });

     if (loading){
        return <div className="reports-loading">Loading reports...</div>;
     }

     if (error&&!stats) {
        return(
            <div className="reports-page">
                <div className="reports-alert">{error}</div>

                <button className="reports-retry" onClick={()=>window.location.reload()}>
                    Retry
                </button>
            </div>
        );
     }

     if (!stats) return null;
     return (
        <div className="reports-page">
            <div className="reports-header">
                <div>
                    <h1>Reports & Analysis</h1>
                    <p>Monitor your inventory and business performance.</p>
                </div>

                <button className="reports-refresh" onClick={()=>window.location.reload()}>
                    Refresh Reports
                </button>
            </div>

            {error&&<div className="reports-alert">{error}</div>}
            <div className="reports-stats">
                <div className="report-card">
                    <span>Total Products</span>
                    <h2>{stats.totalProducts}</h2>
                    <small>Products registered</small>
                </div>

                <div className="report-card">
                    <span>Total Products</span>
                    <h2>{stats.totalProducts}</h2>
                    <small>Registered suppliers</small>
                </div>

                <div className="report-card">
                    <span>Low Stock Products</span>
                    <h2 className="low-stock-number">{stats.lowStockProducts}</h2>
                    <small>Products requiring attention</small>
                </div>

                <div className="report-card">
                    <span>Total Inventory</span>
                    <h2>{stats.totalInventoryQuantity.toLocaleString('en-KE')}</h2>
                    <small>Units currently in stock</small>
                </div>

                <div className="report-card">
                    <span>Total Purchase Value</span>
                    <h2 className="purchase-value">{formatMoney(stats.totalPurchaseValue)}</h2>
                    <small>Overall purchase expenditure</small>
                </div>
            </div>

            <div className="reports-section">
                <div className="reports-section-header">
                    <div>
                        <h2>Low Stock Alerts</h2>
                        <p>Products that have reached their reorder level.</p>
                    </div>
                    <span className="reports-count">{lowStock.length} products</span>
                </div>

                {lowStock.length===0?(
                    <div className="reports-empty">
                        No low-stock products. Inventory looks healthy!
                    </div>
                ):(
                    <div className="reports-table-scroll">
                        <table className="reports-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Current Stock</th>
                                    <th>Reorder Level</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lowStock.map(product=>(
                                    <tr key={product.id}>
                                        <td>{product.name}</td>
                                        <td>{product.sku}</td>
                                        <td>{product.quantity}</td>
                                        <td>{product.reorderLevel}</td>
                                        <td>
                                            <span className="report-warning">
                                                Low Stock
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="reports-section">
                <div className="reports-section-header">
                    <div>
                        <h2>Recent Purchases</h2>
                        <p>Your 10 mostly recently recorded purchases.</p>
                    </div>
                </div>

                {recentPurchases.length===0?(
                    <div className="reports-empty">No recent purchases found.</div>
                ):(
                    <div className="reports-table-scroll">
                        <table className="reports-table">
                            <thead>
                                <tr>
                                    <th>References</th>
                                    <th>Supplier</th>
                                    <th>Items</th>
                                    <th>Total Amount</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>

                                {recentPurchases.map(purchase=>(
                                    <tr key={purchase.id}>
                                        <td>#{purchase.id.slice(0,8)}</td>
                                        <td>{purchase.supplier.name}</td>
                                        <td>{purchase.items.length}</td>
                                        <td>{formatMoney(purchase.totalAmount)}</td>
                                        <td>{formatDate(purchase.CreatedAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="reports-section">
                <div className="reports-section-header">
                    <div>
                        <h2>Recent Stock Movements</h2>
                        <p>Your 10 latest inventory movements.</p>
                    </div>
                </div>

                {recentMovements.length===0?(
                    <div className="reports-empty">
                        No recent stock movements found.
                    </div>
                ):(
                    <div className="reports-table-scroll">
                        <table className="reports-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Movement Type</th>
                                    <th>Quantity</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentMovements.map(movement=>(
                                    <tr key={movement.id}>
                                        <td>{movement.product.name}</td>
                                        <td>
                                            <span className="movement-type">
                                                {movement.type.replace(/_/g,'')}
                                            </span>
                                        </td>
                                        <td>{movement.quantity}</td>
                                        <td>{formatDate(movement.CreatedAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                )}
            </div>
        </div>
     )
}

export default Reports;