import DashboardLayout from '../components/DashboardLayout';
import RestockControl from '../components/RestockControl';
import { useProductData } from '../context/ProductContext';
import { formatCurrency } from '../data/clothingCatalog';

function getStockBarWidth(product, products) {
  const maxStock = Math.max(...products.map((item) => item.stock), 1);
  return Math.round((product.stock / maxStock) * 100);
}

export default function Inventory() {
  const { catalogSummary: summary, products } = useProductData();

  return (
    <DashboardLayout activeItem="Inventory" pageTitle="Inventory">
      <div className="rmkr-page">
        <div className="rmkr-stat-grid">
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad h-full">
              <p className="rmkr-stat-label">Total Stock</p>
              <h3 className="rmkr-stat-value">{summary.totalStock} pcs</h3>
              <p className="rmkr-muted">Across {summary.productCount} clothing products</p>
            </div>
          </div>
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad h-full">
              <p className="rmkr-stat-label">Inventory Value</p>
              <h3 className="rmkr-stat-value">{formatCurrency(summary.inventoryValue)}</h3>
              <p className="rmkr-muted">Current stock value</p>
            </div>
          </div>
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad h-full">
              <p className="rmkr-stat-label">Reorder Alerts</p>
              <h3 className="rmkr-stat-value">{summary.lowStockItems}</h3>
              <p className="rmkr-muted">Items below reorder point</p>
            </div>
          </div>
        </div>

        <div className="rmkr-card">
          <div className="rmkr-panel-header">
            <h6 className="mb-0 dark:text-white">Clothing Inventory</h6>
          </div>
          <div className="rmkr-table-wrap">
            <table className="rmkr-table">
              <thead>
                <tr>
                  <th className="rmkr-th">Item</th>
                  <th className="rmkr-th">Location</th>
                  <th className="rmkr-th">Stock</th>
                  <th className="rmkr-th">Reorder Point</th>
                  <th className="rmkr-th">Status</th>
                  <th className="rmkr-th">Restock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const isLowStock = product.stock <= product.reorderPoint;

                  return (
                    <tr key={product.id}>
                      <td className="rmkr-td">
                        <div className="flex items-center">
                          <div className={`rmkr-swatch mr-3 ${product.swatchClass}`} />
                          <div>
                            <h6 className="mb-0 text-sm font-semibold dark:text-white">{product.name}</h6>
                            <p className="mb-0 text-xs text-slate-400">{product.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="rmkr-td text-sm dark:text-white dark:opacity-80">
                        {product.location}
                      </td>
                      <td className="rmkr-td">
                        <div className="flex min-w-44 items-center">
                          <span className="mr-3 min-w-10 text-sm font-bold dark:text-white">{product.stock}</span>
                          <div className="h-1.5 w-28 rounded bg-gray-200">
                            <div
                              className={`h-1.5 rounded ${isLowStock ? 'bg-red-500' : 'bg-emerald-500'}`}
                              style={{ width: `${getStockBarWidth(product, products)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="rmkr-td text-sm dark:text-white dark:opacity-80">
                        {product.reorderPoint} pcs
                      </td>
                      <td className="rmkr-td">
                        <span className={`rmkr-badge ${
                          isLowStock ? 'rmkr-badge-danger' : 'rmkr-badge-success'
                        }`}>
                          {isLowStock ? 'Reorder' : 'Healthy'}
                        </span>
                      </td>
                      <td className="rmkr-td">
                        <RestockControl productId={product.id} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
