import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import './Suppliers.css';

interface Supplier{
    id:string;
    name:string;
    contactPerson:string|null;
    email:string|null;
    phone:string|null;
    address:string|null;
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

function Suppliers(){
    const {user}=useAuth();

    const [suppliers, setSuppliers]= useState<Supplier[]>([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');
    const [search, setSearch]=useState('');
    const [page, setPage]=useState(1);
    const [totalPages, setTotalPages]=useState(1);
    const [totalSuppliers, SetTotalSuppliers]=useState(0);
    const [showModal, setShowModal]=useState(false);
    const [editingSupplier, setEditingSupplier]=useState<Supplier|null>(null);
    const [saving, setSaving]=useState(false);
    const [formError, setFormError]=useState('');
    const [success, setSuccess]=useState('');

    const [form, setForm]=useState({
        name:'',
        contactPerson:'',
        email:'',
        phone:'',
        address:'',
    });

    const limit= 10;
    const canManage= user?.role==='ADMIN'|| user?.role==='MANAGER';

    const fetchSuppliers=async()=>{
        try{
            setLoading(true);
            setError('');

            const response=await api.get<SupplierResponse>('/suppliers',{
                params:{page, limit, search},
            });

            setSuppliers(response.data.data);
            setTotalPages(response.data.meta.totalPages);
            SetTotalSuppliers(response.data.meta.total);
        }catch (err:any){
            setError(err.response?.data?.message||'Failed to load suppliers.');
        }finally {
            setLoading(false);
        }
    };

    useEffect(()=>{
        const timeout=setTimeout(()=>{
            fetchSuppliers();
        },300);

        return ()=>clearTimeout(timeout);
    },[page, search]);

    useEffect(()=>{
        if (!success) return;
        const timeout= setTimeout(()=>{
            setSuccess('');
        }, 3000);

        return()=> clearTimeout(timeout);
    },[success]);

    const openModal=(supplier?:Supplier)=>{
        setEditingSupplier(supplier||null);
        setFormError('');
        setForm(supplier?{
            name:supplier.name,
            contactPerson:supplier.contactPerson||'',
            email:supplier.email||'',
            phone:supplier.phone||'',
            address:supplier.address||'',
        }:{
            name:'',
            contactPerson:'',
            email:'',
            phone:'',
            address:'',
        });

        setShowModal(true);
    };

    const handleSubmit=async(event:React.FormEvent)=>{
        event.preventDefault();
        try{
            setSaving(true);
            setFormError('');

            const payload={
                name:form.name.trim(),
                contactPerson:form.contactPerson.trim()||undefined,
                email:form.email.trim()|| undefined,
                phone:form.phone.trim()|| undefined,
                address:form.address.trim()||undefined,
            };

            if (editingSupplier) {
                await api.patch(`/suppliers/${editingSupplier.id}`, payload);
                setSuccess('Supplier updated successfully.');
            } else {
                await api.post('/suppliers',payload);
                setSuccess('Supplier added successfully.');
            }

            setShowModal(false);
            fetchSuppliers();
        } catch (err:any){
            setFormError(err.response?.data?.message||'Something went wrong.');
        } finally{
            setSaving(false);
        }
    };

    const handleDelete= async (supplier:Supplier)=>{
        const confirmed=window.confirm(
            'Are you sure you want to delete ${supplier.name}?'
        );

        if (!confirmed) return;
        try{
            await api.delete(`/suppliers/${supplier.id}`);
            setSuccess('Supplier deleted successfully.');

            fetchSuppliers();
        } catch (err:any){
            setError(err.response?.data?.message||'Failed to delete supplier.');
        }
    };

    return(
        <div className="suppliers-page">
            <div className="suppliers-header">
                <div>
                    <h1>Suppliers</h1>
                    <p>Manage your suppliers and their contact information.</p>
                </div>
                {canManage&&(
                    <button onClick={()=>openModal()}>
                        Add Supplier
                    </button>
                )}
            </div>

            {success &&<div className="success-message">{success}</div>}
            {error && <div className="error-message">{error}</div>}

            <div className="supplier-stats">
                <div className="supplier-stat-card">
                    <h3>Total Suppliers</h3>
                    <p>{totalSuppliers}</p>
                </div>
            </div>

            <div className="suppliers-table-container">
                <div className="suppliers-toolbar">
                    <h2>All Suppliers</h2>
                    <input
                    type="search"
                    placeholder="Search suppliers..."
                    value={search}
                    onChange={(event)=>{
                        setSearch(event.target.value);
                        setPage(1);
                    }}/>
                </div>
                {loading?(
                    <p className="supplier-message">Loading suppliers...</p>
                ): suppliers.length===0?(
                    <p className="supplier-message">No suppliers found</p>
                ):(
                    <div className="suppliers-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Contact Person</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    {canManage&& <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {suppliers.map((supplier)=>(
                                    <tr key={supplier.id}>
                                        <td>{supplier.name}</td>
                                        <td>{supplier.contactPerson||'-'}</td>
                                        <td>{supplier.email||'-'}</td>
                                        <td>{supplier.phone||'-'}</td>
                                        <td>{supplier.address||'-'}</td>
                                        {canManage&& (
                                            <td>
                                                <div className="supplier-actions">
                                                    <button onClick={()=>openModal(supplier)}>
                                                        Edit
                                                    </button>
                                                    <button onClick={()=>handleDelete(supplier)}>
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {loading&& totalPages>1&&(
                    <div className="supplier-pagination">
                        <button disabled={page===1}
                        onClick={()=>setPage(page - 1)}>
                            Previous
                        </button>

                        <span>Page {page} of {totalPages}</span>
                        <button
                        disabled={page===totalPages}
                        onClick={()=>setPage(page + 1)}>
                            Next
                        </button>
                    </div>
                )}
            </div>
            {showModal&&(
                <div className="supplier-modal-overlay">
                    <div className="supplier-modal">
                        <h2>{editingSupplier?'Edit Supplier':'Add Supplier'}</h2>

                        {formError &&(
                            <div className="error-message">{formError}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <label>Supplier Name *</label>
                            <input
                            required
                            value={form.name}
                            onChange={(e)=>setForm({...form, name:e.target.value})}/>

                            <label>Contact Person</label>
                            <input
                                value={form.contactPerson}
                                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                            />

                            <label>Email</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />

                            <label>Phone</label>
                            <input
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            />

                            <label>Address</label>
                            <textarea
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                            />

                            <div className="supplier-modal-actions">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button type="submit" disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Supplier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Suppliers;