import { useState,useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import './Inventory.css';

interface Product{
    id:string;
    name:string;
    sku:string;
    quantity:number;
    reorderLevel:number;
}

interface ProductResponse{
    data:Product[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
}

interface StockMovement{
    id:string;
    type:string;
    quantity:number;
    note:string|null;
    createdAt:string;
}

interface MovementResponse{
    data:StockMovement[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
}

interface DashboardStats{
    totalProducts:number;
    totalSuppliers:number;
    totalPurchases:number;
    lowStockProducts:number;
    totalInventoryQuantity:number;
    totalPurchaseValue:number;
}

function Inventory(){
    const {user}=useAuth();
    const [products,setProducts]=useState<Product[]>([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');
    const [page, setPage]=useState(1);
    const [totalPages, setTotalPages]=useState(1);
    const [refreshKey,setRefreshKey]=useState(0);
    const [showStockModal, setShowStockModal]= useState(false);
    const [selectedProduct, setSelectedProduct]=useState<Product|null>(null);
    const [stockAction, setStockAction]= useState<'stock-in'|'stock-out'>('stock-in');
    const [stockForm, setStockForm]= useState({
        quantity:'',
        note:'',
    });
    const [saving, SetSaving]=useState(false);
    const [formError, setFormError]=useState('');
    const [success, setSuccess]=useState('');
    const [showHistoryModal, setShowHistoryModal]=useState(false);
    const [historyProduct, setHistoryProduct]=useState<Product|null>(null);
    const [movements, setMovements]=useState<StockMovement[]>([]);
    const [historyLoading, setHistoryLoading]=useState(false);
    const [historyError, setHistoryError]=useState('');
    const [historyPage, setHistoryPage]=useState(1);
    const [historyTotalPages, setHistoryTotalPages]=useState(1);
    const [showLowStockOnly, setShoLowStockOnly]=useState(false);
    const [dashboardStats, setDashboardStats]=useState<DashboardStats|null>(null);

    const limit=10;

    function openStockModal(
        product:Product,
        action:'stock-in'|'stock-out'
    ){
        setSelectedProduct(product);
        setStockAction(action);
        setStockForm({
            quantity:'',
            note:'',
        });
        setFormError('');
        setShowStockModal(true);
    }

    async function handleStockAdjustment(
        event:React.FormEvent<HTMLFormElement>
    ){
        event.preventDefault();

        if (!selectedProduct) return;
        try{
            SetSaving(true);
            setFormError('');
            setSuccess('');
            await api.post(`/inventory/${selectedProduct.id}/${stockAction}`,{
                quantity:Number(stockForm.quantity),
                note:stockForm.note.trim()||undefined,
            });
            setShowStockModal(false);
            setSelectedProduct(null);
            setSuccess(
                `Stock ${stockAction==='stock-in'? 'added':'removed'} successfully!`
            );
            setRefreshKey((current)=>current+1);
        } catch(error:any){
            setFormError(
                error.response?.data?.message||'Failed to update stock. Please try again.'
            );
        } finally {
            SetSaving(false);
        }
    }

    useEffect(()=>{
        async function fetchInventory(){
            try{
                setLoading(true);
                setError('');

                if (showLowStockOnly) {
                    const response= await api.get<Product[]>('/inventory/low-stock');

                    setProducts(response.data);
                    setTotalPages(1);
                } else{
                    const response= await api.get<ProductResponse>('/products',{
                        params:{
                            page,
                            limit,
                        },
                    });
                    setProducts(response.data.data);
                    setTotalPages(response.data.meta.totalPages);
                }

            } catch{
                setError('Failed to load inventory. Please try again');
            } finally{
                setLoading(false);
            }
        }

        fetchInventory();
    },[page,refreshKey, showLowStockOnly]);

    useEffect(()=>{
        const fetchDashboardStats= async ()=>{
            try{
                const response= await api.get<DashboardStats>('/reports/dashboard');
                setDashboardStats(response.data);
            } catch (error) {
                console.error('Failed to load dashboard statistics:',error);
            }
        };
        fetchDashboardStats();
    },[]);

    const lowStockCount= dashboardStats?.lowStockProducts??0;
    const totalStockUnits=dashboardStats?.totalInventoryQuantity??0;
    const totalProductsCount=dashboardStats?.totalProducts??0;

    async function openHistory(product:Product, pageNumber=1){
        try{
            setHistoryProduct(product);
            setShowHistoryModal(true);
            setHistoryLoading(true);
            setHistoryError('');
            setHistoryPage(pageNumber);

            const response=await api.get<MovementResponse>(
                `/inventory/${product.id}/history`,{
                    params:{
                        page:pageNumber,
                        limit:10,
                    },
                }
            );
            setMovements(response.data.data);
            setHistoryTotalPages(response.data.meta.totalPages);
        } catch{
            setHistoryError('Failed to load stock history.');
        } finally{
            setHistoryLoading(false);
        }
    }

    return(
        <div className="inventory-page">
            <div className="inventory-header">
                <div>
                    <h1>Inventory Management</h1>
                    <p>Monitor stock levels and mange stock movements.</p>
                </div>
            </div>

            {success &&(
                <p className="success-message">{success}</p>
            )}

            <div className="inventory-stats">
                <div className="inventory-stats-card">
                    <h3>Total Products</h3>
                    <p>{totalProductsCount}</p>
                </div>
                <div className="inventory-stats-card">
                    <h3>Stock Units</h3>
                    <p>{totalStockUnits}</p>
                </div>

                <div className="inventory-stats-card">
                    <h3>Low Stock Items</h3>
                    <p>{lowStockCount}</p>
                </div>

            </div>
            <div className="inventory-table-container">
                <div className="inventory-table-heading">
                    <h2>
                        {showLowStockOnly?'Low Stock Products':'Current Stock'}
                    </h2>
                    <button
                    type="button"
                    className="low-stock-filter"
                    onClick={()=>{setPage(1);
                        setShoLowStockOnly((current)=> !current);
                    }}>
                        {showLowStockOnly?'View All Products':'Show Low Stock'}
                    </button>
                </div>
                {loading?(
                    <p>Loading inventory...</p>
                ):error?(
                    <p className="inventory-error">No inventory products found.</p>
                ):(
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Current Stock</th>
                                    <th>Reorder Level</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product)=>(
                                    <tr key={product.id}>
                                        <td>{product.name}</td>
                                        <td>{product.sku}</td>
                                        <td>{product.quantity}</td>
                                        <td>{product.reorderLevel}</td>
                                        <td>
                                            {product.quantity<= product.reorderLevel
                                            ?'Low Stock':'In Stock'}
                                        </td>
                                        <td>
                                            {(user?.role==='ADMIN'|| user?.role==='MANAGER')&&(
                                                <button type="button"
                                                onClick={()=> openStockModal(product,'stock-in')}>
                                                    Stock In
                                                </button>
                                            )}

                                            {(user?.role==='ADMIN'||
                                                user?.role==='MANAGER'||
                                                user?.role==='STAFF'
                                            )&&(
                                                <button type="button"
                                                onClick={()=>openStockModal(product,'stock-out')}>
                                                    Stock Out
                                                </button>
                                            )}

                                            <button type="button"
                                            onClick={()=>openHistory(product)}>
                                                View History
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                )}
            </div>

            <div className="inventory-pagination">
                <button disabled={page<=1||loading}
                onClick={()=>setPage((current)=>current-1)}>
                    Previous
                </button>

                <span>Page {page} of {totalPages}</span>

                <button disabled={page>=totalPages||loading}
                onClick={()=>setPage((current)=>current+1)}>
                    Next
                </button>
            </div>

            {showStockModal && selectedProduct && (
    <div className="modal-overlay">
        <div className="product-modal">

            <div className="modal-header">
                <div>
                    <h2>
                        {stockAction === 'stock-in'
                            ? 'Stock In'
                            : 'Stock Out'}
                    </h2>

                    <p>{selectedProduct.name}</p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowStockModal(false)}
                >
                    X
                </button>
            </div>

            <form onSubmit={handleStockAdjustment}>

                {formError && (
                    <p className="form-error">{formError}</p>
                )}

                <div className="form-group">
                    <label>Quantity *</label>

                    <input
                        type="number"
                        required
                        min="1"
                        step="1"
                        value={stockForm.quantity}
                        onChange={(event) =>
                            setStockForm({
                                ...stockForm,
                                quantity: event.target.value,
                            })
                        }
                        placeholder="Enter quantity"
                    />
                </div>

                <div className="form-group">
                    <label>Note</label>

                    <textarea
                        maxLength={255}
                        value={stockForm.note}
                        onChange={(event) =>
                            setStockForm({
                                ...stockForm,
                                note: event.target.value,
                            })
                        }
                        placeholder="Optional reason for stock adjustment"
                        rows={3}
                    />
                </div>

                <div className="modal-actions">
                    <button
                        type="submit"
                        disabled={saving}
                    >
                        {saving
                            ? 'Processing...'
                            : stockAction === 'stock-in'
                                ? 'Confirm Stock In'
                                : 'Confirm Stock Out'}
                    </button>
                </div>

            </form>
        </div>
    </div>
)}

            {showHistoryModal && historyProduct && (
                <div className="modal-overlay">
                    <div className="product-modal history-modal">
                        <div className="modal-header">
                            <div>
                                <h2>Stock Movement History</h2>
                                <p>{historyProduct.name} ({historyProduct.sku})</p>
                            </div>
                            <button
                                type="button"
                                className="modal-close"
                                onClick={() => {
                                    setShowHistoryModal(false);
                                    setHistoryProduct(null);
                                }}
                            >
                                X
                            </button>
                        </div>

                        {historyLoading ? (
                            <p>Loading stock history...</p>
                        ) : historyError ? (
                            <p className="form-error">{historyError}</p>
                        ) : movements.length === 0 ? (
                            <p>No stock movements found.</p>
                        ) : (
                            <div className="history-table-wrapper">
                                <table className="history-table">
                                    <thead>
                                        <tr>
                                            <th>Movement</th>
                                            <th>Quantity</th>
                                            <th>Note</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {movements.map((movement) => (
                                            <tr key={movement.id}>
                                                <td>
                                                    <span className={`movement-type ${
                                                        movement.type.toLowerCase()
                                                    }`}>
                                                        {movement.type.replace('_', '')}
                                                    </span>
                                                </td>
                                                <td>{movement.quantity}</td>
                                                <td>{movement.note || '-'}</td>
                                                <td>
                                                    {new Date(movement.createdAt).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {!historyLoading && !historyError && historyTotalPages > 1 && (
                            <div className="history-pagination">
                                <button
                                    type="button"
                                    disabled={historyPage <= 1}
                                    onClick={() => openHistory(historyProduct, historyPage - 1)}
                                >
                                    Previous
                                </button>
                                <span>
                                    Page {historyPage} of {historyTotalPages}
                                </span>
                                <button
                                    type="button"
                                    disabled={historyPage >= historyTotalPages}
                                    onClick={() => openHistory(historyProduct, historyPage + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}
export default Inventory;