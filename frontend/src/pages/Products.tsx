import {useEffect, useState, type FormEvent} from 'react';
import { api } from '../services/api';
import {Search, Package} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {Plus, X} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Product{
    id:string;
    name:string;
    sku:string;
    description:string|null;
    price:number|string;
    quantity:number;
    reorderLevel:number;
    createdAt:string;
    updatedAt:string;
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

function Products(){
  const {user}=useAuth();

    const [products, setProducts]=useState<Product[]>([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState('');
    const [searchInput, setSearchInput]=useState('');
    const [search, setSearch]=useState('');
    const [page, setPage]=useState(1);
    const [totalPages, setTotalPages]=useState(1);
    const [totalProducts, setTotalProducts]=useState(0);
    const [showAddModal, setShowAddModal]=useState(false);
    const [saving, setSaving]=useState(false);
    const [success, setSuccess]=useState('');
    const [formError, setFormError]=useState('');
    const [formData,setFormData]=useState({
      name:'',
      sku:'',
      description:'',
      price:'',
      quantity:'0',
      reorderLevel:'0',
    });
    const [refreshKey, setRefreshKey]=useState(0);
    const [showEditModal, setShowEditModal]=useState(false);
    const [selectedProduct, setSelectedProduct]=useState<Product|null>(null);
    const [deletingProductId, setDeletingProductId]=useState<string|null>(null);
    const [showDeleteModal, setShowDeleteModal]=useState(false);
    const [productToDelete, setProductToDelete]=useState<Product|null>(null);

    const limit=10;

    useEffect(()=>{
    async function fetchProducts(){
    try{
    setLoading(true);
    setError('');

    const response= await api.get<ProductResponse>('/products',{
    params:{
    page,
    limit,
    search:search||undefined,
    },
    });

    setProducts(response.data.data);
    setTotalPages(response.data.meta.totalPages);
    setTotalProducts(response.data.meta.total);
    } catch{
    setError('Failed to load products. Please try again.');
    } finally{
    setLoading(false);
    }
    }
    fetchProducts();
    },[page, search,refreshKey]);

    function handleSearch(event: FormEvent<HTMLFormElement>){
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
    }

    async function handleAddProduct(event:FormEvent<HTMLFormElement>){
      event.preventDefault();

      try{
        setSaving(true);
        setFormError('');
        setSuccess('');

        await api.post('/products',{
          name:formData.name.trim(),
          sku:formData.sku.trim(),
          description:formData.description.trim() ||undefined,
          price:Number(formData.price),
          quantity:Number(formData.quantity),
          reorderLevel:Number(formData.reorderLevel),
        });

        setSuccess('Product added successfully!');
        setFormData({
          name:'',
          sku:'',
          description:'',
          price:'',
          quantity:'',
          reorderLevel:'',
        });
        setShowAddModal(false);
        setPage(1);
        setSearch('');
        setSearchInput('');
        setRefreshKey((current)=>current+1);
      } catch (error:any){
        setFormError(
          error.response?.data?.message||'Failed to add product.',
        );
    } finally {
      setSaving(false);
    }
  }

  function handleEditClick(product:Product){
    setSelectedProduct(product);

    setFormData({
      name:product.name,
      sku:product.sku,
      description:product.description||'',
      price:String(product.price),
      quantity:String(product.quantity),
      reorderLevel:String(product.reorderLevel)
    });

    setFormError('');
    setSuccess('');
    setShowEditModal(true)
  }

  async function handleEditProduct(event:
    FormEvent<HTMLFormElement>){
      event.preventDefault();
      if (!selectedProduct) return;
      try{
        setSaving(true);
        setFormError('');
        setSuccess('');

        await api.patch(`/products/${selectedProduct.id}`,{
          name:formData.name.trim(),
          sku:formData.sku.trim(),
          description:formData.description.trim()|| undefined,
          price:Number(formData.price),
          quantity:Number(formData.quantity),
          reorderLevel:Number(formData.reorderLevel),
        });

        setShowEditModal(false);
        setSelectedProduct(null);
        setSuccess('Product updated successfully!');
        setRefreshKey((current)=>current+1);
      } catch (error:any){
        setFormError(
          error.response?.data?.message||'Failed to upddate product.',
        );
      } finally{
        setSaving(false);
      }
  }

  function handleDeleteClick(product:Product){
    setProductToDelete(product);
    setFormError('');
    setSuccess('');
    setShowDeleteModal(true);
  }

  async function handleDeleteProduct(){
    if (!productToDelete) return;

    try {
      setDeletingProductId(productToDelete.id);
      setFormError('');
      setSuccess('');

      await api.delete(`/products/${productToDelete.id}`);
      setShowDeleteModal(false);
      setSuccess('${productToDelete.name} deleted successfully!');
      setProductToDelete(null);
      setRefreshKey((current)=>current+1);
    } catch (error:any){
      setFormError(
        error.response?.data?.message||'Failed to delete product.',
      );
    } finally{
      setDeletingProductId(null);
    }
  }

return (
  <div className="products-page">

    <div className="products-header">
      <div>
        <h1>Products</h1>
        <p>Manage your inventory products and stock levels.</p>
      </div>
      {(user?.role==='ADMIN'||user?.role==='MANAGER')&&(
        <button className="add-product-button" onClick={()=>{
          setFormError('');
          setShowAddModal(true);
        }}>
          <Plus size={18}/>
           Add Product
        </button>
      )}
    </div>
    {success&& (
      <p className="success-message">{success}</p>
    )}
    <div className="products-toolbar">
      <form onSubmit={handleSearch} className="product-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search by product name or SKU..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        <button type="submit">Search</button>
      </form>

      <span className="product-count">
        {totalProducts} products found
      </span>
    </div>

    <div className="products-table-container">

      {loading ? (
        <p className="products-message">Loading products...</p>
      ) : error ? (
        <p className="products-error">{error}</p>
      ) : products.length === 0 ? (
        <div className="products-message">
          <Package size={35} />
          <p>No products found.</p>
        </div>
      ) : (

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Reorder Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <Link to={`/products/${product.id}`}>
                    <strong>{product.name}</strong>
                    </Link>
                  </td>

                  <td>{product.sku}</td>

                  <td>
                    KSh {Number(product.price).toLocaleString()}
                  </td>

                  <td>{product.quantity}</td>

                  <td>{product.reorderLevel}</td>

                  <td>
                    <span
                      className={
                        product.quantity <= product.reorderLevel
                          ? 'product-status low'
                          : 'product-status available'
                      }
                    >
                      {product.quantity <= product.reorderLevel
                        ? 'Low Stock'
                        : 'In Stock'}
                    </span>
                  </td>
                  <td>
                    {(user?.role==='ADMIN'||user?.role==='MANAGER')&&(
                      <button
                      type="button"
                      className="edit-product-button"
                      onClick={()=>handleEditClick(product)}>
                        Edit
                      </button>
                    )}
                    {user?.role==='ADMIN' &&(
                      <button type="button" className="delete-product-button"
                      onClick={()=>handleDeleteClick(product)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      )}

    </div>

    <div className="products-pagination">
      <button
        disabled={page <= 1 || loading}
        onClick={() => setPage((current) => current - 1)}
      >
        Previous
      </button>

      <span>
        Page {page} of {totalPages}
      </span>

      <button
        disabled={page >= totalPages || loading}
        onClick={() => setPage((current) => current + 1)}
      >
        Next
      </button>
    </div>

    {(showAddModal || showEditModal)&&(
      <div className="modal-overlay">
        <div className="product-modal">
          <div className="modal-header">
            <div>
              <h2>{showEditModal?'Edit Product':'Add New Product'}</h2>
              <p>Enter the details of your new inventory item.</p>
            </div>

            <button type="button" className="modal-close" onClick={()=>{
            setShowAddModal(false);
            setShowEditModal(false);
            setSelectedProduct(null);
            }}>
              <X size={20}/>
            </button>
          </div>

          <form onSubmit={showEditModal? handleEditProduct:handleAddProduct}>
            {formError&&(
              <p className="form-error">{formError}</p>
            )}

            <div className="form-group">
              <label>Product Name*</label>
              <input
              type="text"
              required
              maxLength={100}
              value={formData.name}
              onChange={(event)=> setFormData({...formData,name:
                event.target.value})
              }
              placeholder="e.g Cement"/>

            </div>

            <div className="form-group">
              <label>SKU*</label>
              <input
              type="text"
              required
              maxLength={50}
              value={formData.sku}
              onChange={(event)=>setFormData({...formData, sku:event.target.value})}
              placeholder="e.g CEM-001"/>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
              maxLength={500}
              value={formData.description}
              onChange={(event)=> setFormData({...formData, description:
                event.target.value
              })}
              placeholder="Optional product description"
              rows={3}/>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Price(Ksh)*</label>
                <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(event)=> setFormData({...formData, price:
                  event.target.value
                })}
                placeholder="0.00"/>
              </div>

              <div className="form-group">
                <label>Quantity</label>
                <input
                type="number"
                min="0"
                step="1"
                value={formData.quantity}
                onChange={(event)=> setFormData({...formData,quantity:
                  event.target.value
                })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Reorder Level</label>
              <input
              type="number"
              min="0"
              step="1"
              value={formData.reorderLevel}
              onChange={(event)=> setFormData({...formData, reorderLevel:
                event.target.value
              })}
              />
            </div>

            <div className="modal-actions">
              <button type="submit" className="save-product-button" disabled={saving}>
                {saving?'Saving...':showEditModal?'Update Product':'Save Product'}
              </button>
            </div>
          </form>
        </div>
        </div>
    )}

    {showDeleteModal&&productToDelete&&(
      <div className="delete-modal-overlay">
        <div className="delete-modal">
          <h2>Delete Product?</h2>
          <p>
            Are you sure you want to delete
            <strong>{productToDelete.name}</strong>?
          </p>

          <div className="delete-product-details">
            <p>
              <strong>SKU:</strong>{productToDelete.sku}
            </p>

            <p>
              <strong>Quantity:</strong>{productToDelete.quantity}
            </p>
          </div>
          <p className="delete-warning">
            This action cannot be undone. Products with purchase or stock movement history cannot be deleted.
          </p>

          {formError&&(
            <p className="form-error">{formError}</p>
          )}

          <div className="delete-modal-actions">
            <button type="button" className="cancel-delete-button"
            disabled={deletingProductId !==null}
            onClick={()=>{
              setShowDeleteModal(false);
              setProductToDelete(null);
              setFormError('');
            }}>
              Cancel
            </button>

            <button type="button" className="confirm-delete-button"
            disabled={deletingProductId !==null}
            onClick={handleDeleteProduct}>
              {deletingProductId=== productToDelete.id
              ?'Deleting...':'Confirm Delete'}
            </button>
          </div>
        </div>
        </div>
    )}

  </div>
);
}
export default Products;