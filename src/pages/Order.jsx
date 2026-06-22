import DashboardLayout from '../components/DashboardLayout';
import { useOrderData } from '../context/OrderContext';
import { formatCurrency } from '../data/clothingCatalog';

const statusClasses = {
  Pending: 'rmkr-badge-neutral',
  Preparing: 'rmkr-badge-info',
  Shipping: 'rmkr-badge-warning',
  Delivered: 'rmkr-badge-success',
  Cancelled: 'rmkr-badge-danger',
};

export default function Order() {
  const {
    getAllowedNextStatuses,
    orderRows,
    orderSummary: summary,
    updateOrderStatus,
  } = useOrderData();

  return (
    <DashboardLayout activeItem="Order" pageTitle="Order">
      <div className="rmkr-page">
        <div className="rmkr-stat-grid">
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad">
              <p className="rmkr-stat-label">Orders</p>
              <h3 className="rmkr-stat-value">{summary.orderCount}</h3>
              <p className="rmkr-muted">Latest clothing orders</p>
            </div>
          </div>
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad">
              <p className="rmkr-stat-label">Open Orders</p>
              <h3 className="rmkr-stat-value">{summary.openOrders}</h3>
              <p className="rmkr-muted">Pending to shipping</p>
            </div>
          </div>
          <div className="rmkr-stat-col">
            <div className="rmkr-card rmkr-card-pad">
              <p className="rmkr-stat-label">Order Value</p>
              <h3 className="rmkr-stat-value">{formatCurrency(summary.revenue)}</h3>
              <p className="rmkr-muted">From listed orders</p>
            </div>
          </div>
        </div>

        <div className="rmkr-card">
          <div className="rmkr-panel-header">
            <h6 className="mb-0 dark:text-white">Order List</h6>
          </div>
          <div className="rmkr-table-wrap">
            <table className="rmkr-table">
              <thead>
                <tr>
                  <th className="rmkr-th">Order</th>
                  <th className="rmkr-th">Customer</th>
                  <th className="rmkr-th">Product</th>
                  <th className="rmkr-th">Qty</th>
                  <th className="rmkr-th">Total</th>
                  <th className="rmkr-th">Status</th>
                  <th className="rmkr-th">Action</th>
                </tr>
              </thead>
              <tbody>
                {orderRows.map((order) => {
                  const allowedStatuses = getAllowedNextStatuses(order.status);

                  return (
                    <tr key={order.id}>
                      <td className="rmkr-td">
                        <h6 className="mb-0 text-sm font-semibold dark:text-white">{order.id}</h6>
                        <p className="mb-0 text-xs text-slate-400">{order.date}</p>
                      </td>
                      <td className="rmkr-td text-sm dark:text-white dark:opacity-80">
                        {order.customer}
                      </td>
                      <td className="rmkr-td">
                        <div className="flex items-center">
                          <div className={`rmkr-swatch mr-3 ${order.product.swatchClass}`} />
                          <div>
                            <p className="mb-0 text-sm font-semibold dark:text-white">{order.product.name}</p>
                            <p className="mb-0 text-xs text-slate-400">{order.channel}</p>
                          </div>
                        </div>
                      </td>
                      <td className="rmkr-td text-sm font-bold dark:text-white">
                        {order.quantity}
                      </td>
                      <td className="rmkr-td text-sm font-bold dark:text-white">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="rmkr-td">
                        <span className={`rmkr-badge ${statusClasses[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="rmkr-td">
                        {allowedStatuses.length ? (
                          <div className="flex flex-wrap gap-2">
                            {allowedStatuses.map((nextStatus) => (
                              <button
                                key={nextStatus}
                                type="button"
                                onClick={() => updateOrderStatus(order.id, nextStatus)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all hover:-translate-y-px ${
                                  nextStatus === 'Cancelled'
                                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                                    : 'bg-blue-500 text-white hover:bg-blue-600'
                                }`}
                              >
                                {nextStatus === 'Cancelled' ? 'Cancel' : `Move to ${nextStatus}`}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">No next step</span>
                        )}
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
