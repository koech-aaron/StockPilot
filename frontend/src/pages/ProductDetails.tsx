import { useEffect,useState } from "react";
import {useNavigate, useParams} from 'react-router-dom';
import {api} from '../services/api';
import {useAuth} from '../context/AuthContext';
import './ProductDetails.css'

interface Product{
    id:string;
    name:string;
    sku:string;
    description?:string|null;
    price:number|string;
    quantity:number;
    reorderLevel:number;
}

interface StockMovement{
    id:string;
    type:string;
    quantity:number;
    note?:string|null;
    CreatedAt:string;
}

interface PurchaseItem{
    id:string;
    quantity:number;
    unitCost:number|string;
    subtotal:number|string;
    product:Product;
}

interface Purchase{
    id:string;
    CreatedAt:string;
    totalAmount:number|string;
    supplier:{
        name:string;
    }
    items:PurchaseItem[];
}

interface PaginatedResponse<T>{
    data:T[];
    meta:{
        total:number;
        page:number;
        limit:number;
        totalPages:number;
    };
}


function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();
  const role = user?.role;

  const canViewPurchases =
    role === 'ADMIN' || role === 'MANAGER';

  const [product, setProduct] = useState<Product | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchProductDetails() {
      if (!id) return;

      try {
        setLoading(true);
        setError('');

        const [productResponse, movementResponse] =
          await Promise.all([
            api.get<Product>(`/products/${id}`),
            api.get<PaginatedResponse<StockMovement>>(
              `/inventory/${id}/history?page=1&limit=10`
            ),
          ]);

        setProduct(productResponse.data);
        setMovements(movementResponse.data.data);

        if (canViewPurchases) {
          const purchaseResponse =
            await api.get<PaginatedResponse<Purchase>>(
              `/purchases?productId=${id}&page=1&limit=10`
            );

          setPurchases(purchaseResponse.data.data);
        }
      } catch (error: any) {
        setError(
          error.response?.data?.message ||
          'Failed to load product details.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProductDetails();
  }, [id, canViewPurchases]);

  if (loading) {
    return <p>Loading product details...</p>;
  }

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={() => navigate('/products')}>
          Back to Products
        </button>
      </div>
    );
  }

  if (!product) {
    return <p>Product not found.</p>;
  }

  const stockStatus =
    product.quantity <= product.reorderLevel
      ? 'Low Stock'
      : 'In Stock';

  return (
    <div className="product-details">
      <button onClick={() => navigate('/products')}>
        ← Back to Products
      </button>

      <h1>{product.name}</h1>
      <p>{product.description || 'No description available.'}</p>

      <div className="product-overview">
        <div>
          <h3>SKU</h3>
          <p>{product.sku}</p>
        </div>

        <div>
          <h3>Unit Price</h3>
          <p>KSh {Number(product.price).toLocaleString()}</p>
        </div>

        <div>
          <h3>Available Quantity</h3>
          <p>{product.quantity}</p>
        </div>

        <div>
          <h3>Reorder Level</h3>
          <p>{product.reorderLevel}</p>
        </div>

        <div>
          <h3>Stock Status</h3>
          <p>{stockStatus}</p>
        </div>
      </div>

      <section>
        <h2>Stock Movement History</h2>

        {movements.length === 0 ? (
          <p>No stock movements recorded.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Movement Type</th>
                <th>Quantity</th>
                <th>Note</th>
              </tr>
            </thead>

            <tbody>
              {movements.map((movement) => (
                <tr key={movement.id}>
                  <td>
                    {new Date(movement.CreatedAt).toLocaleString()}
                  </td>
                  <td>{movement.type}</td>
                  <td>{movement.quantity}</td>
                  <td>{movement.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {canViewPurchases && (
        <section>
          <h2>Purchase History</h2>

          {purchases.length === 0 ? (
            <p>No purchases recorded for this product.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Supplier</th>
                  <th>Quantity</th>
                  <th>Unit Cost</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {purchases.map((purchase) => {
                  const item = purchase.items.find(
                    (entry) => entry.product.id === product.id
                  );

                  if (!item) return null;

                  return (
                    <tr key={item.id}>
                      <td>
                        {new Date(purchase.CreatedAt).toLocaleDateString()}
                      </td>
                      <td>{purchase.supplier.name}</td>
                      <td>{item.quantity}</td>
                      <td>
                        KSh {Number(item.unitCost).toLocaleString()}
                      </td>
                      <td>
                        KSh {Number(item.subtotal).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}

export default ProductDetails;
