import DashboardLayout from '../components/DashboardLayout';
import { useProductData } from '../context/ProductContext';
import { formatCurrency } from '../data/clothingCatalog';

export default function Report() {
  const {
    catalogSummary: summary,
    categoryRows,
    products,
    topProduct,
  } = useProductData();

  return (
    <DashboardLayout activeItem="Report" pageTitle="Report">
      <div className="rmkr-page">
        <div className="rmkr-stat-grid">
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad">
              <p className="rmkr-stat-label">Sales Value</p>
              <h3 className="rmkr-stat-value">{formatCurrency(summary.salesValue)}</h3>
              <p className="rmkr-muted">Six clothing products</p>
            </div>
          </div>
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad">
              <p className="rmkr-stat-label">Units Sold</p>
              <h3 className="rmkr-stat-value">{summary.totalSold}</h3>
              <p className="rmkr-muted">Catalog performance</p>
            </div>
          </div>
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad">
              <p className="rmkr-stat-label">Best Seller</p>
              <h3 className="rmkr-stat-value">{topProduct.name}</h3>
              <p className="rmkr-muted">{topProduct.sold} units sold</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap -mx-3">
          <div className="mb-6 w-full px-3 xl:mb-0 xl:w-7/12">
            <div className="rmkr-card h-full p-6">
              <h6 className="mb-5 dark:text-white">Category Sales</h6>
              <div className="space-y-4">
                {categoryRows.map(([category, total]) => {
                  const percentage = Math.round((total.sold / summary.totalSold) * 100);

                  return (
                    <div key={category}>
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <p className="mb-0 text-sm font-bold text-slate-700 dark:text-white">{category}</p>
                          <p className="mb-0 text-xs text-slate-400">{total.sold} units sold</p>
                        </div>
                        <span className="text-sm font-bold text-slate-700 dark:text-white">{formatCurrency(total.value)}</span>
                      </div>
                      <div className="h-2 rounded bg-gray-200">
                        <div className="h-2 rounded bg-gradient-to-r from-blue-500 to-emerald-500" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-full px-3 xl:w-5/12">
            <div className="rmkr-card h-full p-6">
              <h6 className="mb-5 dark:text-white">Product Ranking</h6>
              <div className="space-y-4">
                {[...products]
                  .sort((first, second) => second.sold - first.sold)
                  .map((product, index) => (
                    <div key={product.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-b-0 dark:border-white/10">
                      <div className="flex items-center">
                        <div className="mr-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/13 text-sm font-bold text-blue-500">
                          {index + 1}
                        </div>
                        <div>
                          <p className="mb-0 text-sm font-bold text-slate-700 dark:text-white">{product.name}</p>
                          <p className="mb-0 text-xs text-slate-400">{product.category}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-700 dark:text-white">{product.sold}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
