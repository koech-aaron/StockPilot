import {useCallback, useEffect, useState} from 'react';
import type { FormEvent } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Purchases.css';

interface Supplier{
    id:string;
    name:string;
}

interface Product{
    id:string;
    name:string;
    sku:string;
    quantity:number;
}
interface PurchaseItem{
    id:string;
    productId:string;
    quantity:number;
    unitCost:number|string;
    subtotal:number|string;
    product:Product;
}

interface Purchase{
    id:string;
    supplierId:string;
    totalAmount:number|string;
    CreatedAt:string;
    supplier:Supplier;
    items:PurchaseItem[];
}

interface PurchaseResponse{
    data:Purchase[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
}

interface SupplierResponse{
    data:Supplier[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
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

interface DashboardStats{
    totalPurchases:number;
    totalPurchaseValue:number;
}

function Purchases(){
    const {user}=useAuth();
    const canManage=user?.role==='ADMIN'||user?.role==='MANAGER';

    const [purchases, setPurchases]=useState<Purchase[]>([]);
    const [suppliers, setSuppliers]=useState<Supplier[]>([]);
    const [products, setProducts]=useState<Product[]>([]);
    const [stats, setStats]=useState<DashboardStats|null>(null);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');
    const [success, setSuccess]=useState('');
    const [page, setPage]=useState(1);
    const [totalPages, setTotalPages]=useState(1);
    const [totalPurchases, setTotalPurchases]=useState(0);
    const [supplierFilter, setSupplierFilter]=useState('');
    const [productFilter, setProductFilter]=useState('');
    const [startDate, setStartDate]=useState('');
    const [endDate, setEndDate]=useState('');
    const [showModal, setShowModal]=useState(false);
    const [saving, setSaving]=useState(false);
    const [formError, setFormError]=useState('');
    const [selectedSupplier, setSelectedSupplier]=useState('');
    const [purchaseItems, setPurchaseItems]=useState([{
        productId:'', quantity:'1', unitCost:''},]);
    const [selectedPurchase, setSelectedPurchase]=useState<Purchase|null>(null);
    const [detailsLoading, setDetailsLoading]=useState(false);

    const limit=10;
    const fetchPurchases=useCallback(async()=>{
        try{
            setLoading(true);
            setError('');

            const params:Record<string, string|number>={
                page,
                limit,
            };
            if (supplierFilter) params.supplierId=supplierFilter;
            if (productFilter) params.productId=productFilter;
            if (startDate) params.startDate=startDate;
            if (endDate) params.endDate=endDate;

            const response=await api.get<PurchaseResponse>('/purchases',{params});
            setPurchases(response.data.data);
            setTotalPages(response.data.meta.totalPages);
            setTotalPurchases(response.data.meta.total);
        } catch(err:any){
            setError(err.response?.data?.message||'Failed to load purchases.');
        } finally{
            setLoading(false);
        }
    },[page, supplierFilter, productFilter, startDate, endDate]);

    useEffect(()=>{
        void fetchPurchases();
    },[fetchPurchases]);

    useEffect(()=>{
        const fetchFormData= async()=>{
            try{
                const [supplierResponse, productResponse, dashboardResponse]=
                await Promise.all([
                    api.get<SupplierResponse>('/suppliers',{
                        params:{page:1, limit:100},
                    }),
                api.get<ProductResponse>('/products',
                    {params:{page:1, limit:100},}),
                api.get<DashboardStats>('/reports/dashboard'),

                ]);
                setSuppliers(supplierResponse.data.data);
                setProducts(productResponse.data.data);
                setStats(dashboardResponse.data);
            } catch (err){
                console.error('Failed to load purchase form data', err);
            }
        };

        fetchFormData();
    },[]);

    useEffect(()=>{
        if (!success) return;

        const timeout=setTimeout(()=>setSuccess(''),3000);
        return ()=>clearTimeout(timeout);
    },[success]);

    const grandTotal=purchaseItems.reduce((total, item)=>{
        return total + (Number(item.quantity)* Number(item.unitCost||0));
    },0);

    const updateItem=(
        index:number,
        field:'productId'|'quantity'|'unitCost',
        value:string
    )=>{
        setPurchaseItems(current=>current.map((item,i)=>
        i===index?{...item, [field]:value}:item));
    };

    const addItem=()=>{
        setPurchaseItems(current=>[
            ...current,
            {productId:'',quantity:'1', unitCost:''},
        ]);
    };

    const removeItem=(index:number)=>{
        setPurchaseItems(current=>
            current.filter((_,i)=>i !==index));
    };

    const openCreateModal=()=>{
        setSelectedSupplier('');
        setPurchaseItems([{productId:'',quantity:'1', unitCost:''}]);
        setFormError('');
        setShowModal(true);
    };

    const handleCreatePurchase=async(event:FormEvent<HTMLFormElement>)=>{
        event.preventDefault();

        if (!selectedSupplier) {
            setFormError('Please select a supplier.');
            return;
        }

        const invalidItem=purchaseItems.some(item=>!item.productId||
            !Number.isInteger(Number(item.quantity))||
            Number(item.quantity)<1||
            item.unitCost===''||
            !Number.isFinite(Number(item.unitCost))||
            Number(item.unitCost)<0||
            !/^\d+(\.\d{1,2})?$/.test(item.unitCost)
        );

        if (invalidItem) {
            setFormError('Check each product, quantity and unit cost. Unit costs must have at most 2 decimal places.');
            return;
        }
        try {
            setSaving(true);
            setFormError('');

            await api.post('/purchases',{
                supplierId:selectedSupplier,
                items:purchaseItems.map(item=>({
                    productId:item.productId,
                    quantity:Number(item.quantity),
                    unitCost:Number(item.unitCost),
                })),
            });

            setShowModal(false);
            setSuccess('Purchase created successfully. Inventory has been updated.');
            await fetchPurchases();

            const dashboardResponse= await api.get<DashboardStats>('/reports/dashboard');
            setStats(dashboardResponse.data);
        } catch (err:any) {
            setFormError(err.response?.data?.message||'Failed to create purchase.');
        } finally{
            setSaving(false);
        }
    };

    const viewDetails=async (id:string)=>{
        try{
            setDetailsLoading(true);
            setSelectedPurchase(null);

            const response=await api.get<Purchase>(`/purchases/${id}`);
            setSelectedPurchase(response.data);
        } catch(err:any){
            setError(err.response?.data?.message||'Failed to load purchase details.');
        } finally{
            setDetailsLoading(false);
        }
    };

    const formatMoney=(amount:number|string)=>`Ksh ${Number(amount).toLocaleString('en-KE',{
        minimumFractionDigits:2,
        maximumFractionDigits:2,
    })}`;

    return (
        <div className="purchases-page">
            <div className="purchases-header">
                <div>
                    <h1>Purchases</h1>
                    <p>Track purchases and manage incoming stock.</p>
                </div>

                {canManage&&(
                    <button className="primary-button"
                    onClick={openCreateModal}>
                        New Purchase
                    </button>
                )}
            </div>
            {success&& <div className="purchase-success">{success}</div>}
            {error && <div className="purchase-error">{error}</div>}

            <div className="purchase-stats">
                <div className="purchase-stat-card">
                    <span>Total Purchases</span>
                    <h2>{stats?.totalPurchases??totalPurchases}</h2>
                </div>

                <div className="purchase-stat-card">
                    <span>Total Purchase Value</span>
                    <h2>{formatMoney(stats?.totalPurchaseValue??0)}</h2>
                </div>
                <div className="purchase-stat-card">
                    <span>Filtered Results</span>
                    <h2>{totalPurchases}</h2>
                </div>
            </div>

            <div className="purchase-table-container">
                <div className="purchase-toolbar">
                    <h2>Purchase History</h2>

                    <div className="purchase-filters">
                        <select
                        value={supplierFilter}
                        onChange={e=>{
                            setSupplierFilter(e.target.value);
                            setPage(1);
                        }}>
                            <option value="">All Suppliers</option>
                            {suppliers.map(supplier=>(
                                <option key={supplier.id}
                                value={supplier.id}>
                                    {supplier.name}
                                </option>
                            ))}
                        </select>
                        <input
                        type="date"
                        value={startDate}
                        onChange={e=>{
                            setStartDate(e.target.value);
                            setPage(1)
                        }}
                        aria-label="Start Date"/>

                        <input
                        type="date"
                        value={endDate}
                        min={startDate||undefined}
                        onChange={e=>{
                            setEndDate(e.target.value);
                            setPage(1);
                        }}
                        aria-label="End Date"/>

                        <button type="button" className="clear-filters"
                        onClick={()=>{
                            setSupplierFilter('');
                            setProductFilter('');
                            setStartDate('');
                            setEndDate('');
                            setPage(1);
                        }}>
                            Clear
                        </button>
                    </div>
                </div>

                {loading?(
                    <p className="purchase-message">Loading purchases...</p>
                ):purchases.length===0?(
                    <p className="purchase-message">No purchases found.</p>
                ):(
                    <div className="purchase-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Purchase Reference</th>
                                    <th>Supplier</th>
                                    <th>Date</th>
                                    <th>Items</th>
                                    <th>Total Amount</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {purchases.map(purchase=>(
                                    <tr key={purchase.id}>
                                        <td>#{purchase.id.slice(0,8).toUpperCase()}</td>
                                        <td>{purchase.supplier?.name||'Unknown'}</td>
                                        <td>{new
                                            Date(purchase.CreatedAt).toLocaleDateString()}</td>
                                        <td>{purchase.items?.length??0}</td>
                                        <td>{formatMoney(purchase.totalAmount)}</td>
                                        <td>
                                            <button className="view-purchase-button"
                                            onClick={()=>viewDetails(purchase.id)}>
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                )}

                {!loading && totalPages>1&& (
                    <div className="purchase-pagination">
                        <button disabled={page===1} onClick={()=>setPage(p=>p+1)}>
                            Next
                        </button>
                    </div>
                )}
            </div>

            {showModal&&(
                <div className="purchase-modal-overlay">
                    <div className="purchase-modal purchase-create-modal">
                        <div className="purchase-modal-header">
                            <h2>Create Purchase</h2>
                            <button type="button" onClick={()=>setShowModal(false)}>X</button>
                        </div>
                        {formError && <div className="purchase-error">{formError}</div>}

                        <form onSubmit={handleCreatePurchase}>
                            <label>Supplier*</label>
                            <select
                            required
                            value={selectedSupplier}
                            onChange={e=> setSelectedSupplier(e.target.value)}>
                            <option value="">Select suppliers</option>
                            {suppliers.map(supplier=>(
                                <option key={supplier.id} value={supplier.id}>
                                    {supplier.name}
                                </option>
                            ))}
                            </select>

                            <div className="purchase-items-heading">
                                <h3>Purchase Items</h3>
                                <button type="button" onClick={addItem}>Add Product</button>
                            </div>
                            {purchaseItems.map((item,index)=>(
                                <>
                                <div className="purchase-item-fields">
                                    <div>
                                        <label>Product*</label>
                                        <select
                                        required
                                        value={item.productId}
                                        onChange={e=> updateItem(index, 'productId', e.target.value)}>
                                            <option value="">Select Product</option>
                                            {products.map(product=>(
                                                <option key={product.id} value={product.id}>
                                                    {product.name} ({product.sku})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label>Unit Cost(Ksh)*</label>
                                        <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={item.unitCost}
                                        onChange={e=> updateItem(index, 'unitCost', e.target.value)}/>
                                    </div>
                                </div>

                                <div className="purchase-item-footer">
                                    <span>
                                        Subtotal:{formatMoney(
                                            Number(item.quantity)* Number(item.unitCost||0)
                                        )}
                                    </span>

                                    {purchaseItems.length>1&&(
                                        <button type="button" className="remove-purchase-item"
                                        onClick={()=>removeItem(index)}>
                                            Remove
                                        </button>
                                    )}
                                </div>
                                </>
                            ))}

                            <div className="purchase-grand-total">
                                <span>Grand Total</span>
                                <strong>{formatMoney(grandTotal)}</strong>
                            </div>

                            <div className="purchase-modal-actions">
                                <button
                                type="button"
                                className="cancel-button"
                                onClick={()=>setShowModal(false)} disabled={saving}>
                                    Cancel
                                </button>
                                <button type="submit" className="primary-button" disabled={saving}>
                                    {saving?'Creating...':'Create Purchase'}
                                </button>
                            </div>
                        </form>
                    </div>
                    </div>
            )}

            {(detailsLoading|| selectedPurchase)&&(
                <div className="purchase-modal-overlay">
                    <div className="purchase-modal purchase-details-nodal">
                        {detailsLoading?(
                            <p className="purchase-message">Loading purchase details...</p>

                        ):selectedPurchase&&(
                            <>
                            <div className="purchase-modal-header">
                                <h2>Purchase Details</h2>
                                <button type="button" onClick={()=>setSelectedPurchase(null)}>X</button>
                                </div>

                                <div className="purchase-details-summary">
                                    <p><strong>Reference:</strong>
                                    #{selectedPurchase.id.slice(0,8).toUpperCase()}</p>
                                    <p><strong>Supplier:</strong>
                                    {selectedPurchase.supplier?.name}</p>
                                    <p><strong>Date:</strong>{new Date(selectedPurchase.CreatedAt).toLocaleString()}</p>
                                </div>

                                <div className="purchase-details-table-wrapper">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Quantity</th>
                                                <th>Unit Cost</th>
                                                <th>Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedPurchase.items.map(item=>(
                                                <tr key={item.id}>
                                                    <td>{item.product?.name}</td>
                                                    <td>{item.quantity}</td>
                                                    <td>{formatMoney(item.unitCost)}</td>
                                                    <td>{formatMoney(item.subtotal)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="purchase-grand-total">
                                    <span>Total Amount</span>
                                    <strong>{formatMoney(selectedPurchase.totalAmount)}</strong>
                                </div>
                                </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Purchases;