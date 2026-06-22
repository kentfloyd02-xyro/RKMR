import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useOrderData } from '../context/OrderContext';
import { formatCurrency } from '../data/clothingCatalog';

export default function DeliveryStatus() {
  const {
    deliveryStatusRows: orderStatuses,
    getAllowedNextStatuses,
    orderRows,
    updateOrderStatus,
  } = useOrderData();
  const statusKeys = orderStatuses.map((status) => status.key);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedStatus = searchParams.get('status');
  const hasValidStatus = requestedStatus && statusKeys.includes(requestedStatus);

  useEffect(() => {
    if (!hasValidStatus) {
      setSearchParams({ status: 'pending' }, { replace: true });
    }
  }, [hasValidStatus, setSearchParams]);

  const activeStatusKey = hasValidStatus ? requestedStatus : 'pending';
  const activeStatus = orderStatuses.find((status) => status.key === activeStatusKey);
  const visibleOrders = orderRows.filter((order) => order.status.toLowerCase() === activeStatusKey);

  return (
    <DashboardLayout activeItem="Delivery Status" pageTitle={`${activeStatus.label} Delivery Status`}>
      <div className="rmkr-page">
        <div className="flex flex-wrap -mx-3">
          <div className="w-full max-w-full px-3">
            <div className="rmkr-card relative mb-6 flex min-w-0 flex-col break-words border-0">
              <div className="flex-auto p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
                      Delivery Workflow
                    </p>
                    <h4 className="mb-2 font-bold dark:text-white">{activeStatus.label} Delivery Status</h4>
                    <p className="mb-0 text-sm leading-relaxed text-slate-500 dark:text-white dark:opacity-80">
                      {activeStatus.description}
                    </p>
                  </div>

                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tl from-blue-500 to-violet-500 text-white shadow-lg">
                    <i className="ni ni-delivery-fast text-xl" />
                  </div>
                </div>

                <div className="mb-6 flex flex-col" style={{ gap: '14px' }}>
                  {orderStatuses.map((status) => {
                    const isActive = status.key === activeStatusKey;
                    const statusCard = (
                      <Link
                        to={`/delivery-status?status=${status.key}`}
                        className={`flex w-full items-center justify-between rounded-2xl px-5 py-4 transition-all ${
                          isActive
                            ? 'bg-white text-slate-700 shadow-none'
                            : 'border border-slate-200 bg-white text-slate-500 hover:border-blue-500 dark:border-white/10 dark:bg-slate-850 dark:text-white dark:opacity-80'
                        }`}
                      >
                        <div>
                          <p className={`mb-1 text-sm font-semibold ${isActive ? 'text-blue-500' : 'text-slate-700 dark:text-white'}`}>
                            {status.label}
                          </p>
                          <p className="mb-0 text-xs text-slate-400 dark:text-white dark:opacity-60">
                            {status.description}
                          </p>
                        </div>

                        <span className={`rounded-xl px-4 py-2 text-sm font-bold ${
                          isActive
                            ? 'bg-blue-500/13 text-blue-500'
                            : 'bg-gray-50 text-slate-500 dark:bg-slate-900 dark:text-white'
                        }`}>
                          {status.count}
                        </span>
                      </Link>
                    );

                    return (
                      <div
                        key={status.key}
                        className={isActive ? 'rounded-2xl bg-gradient-to-tl from-blue-500 to-violet-500' : ''}
                        style={isActive ? { padding: '1px' } : undefined}
                      >
                        {statusCard}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-slate-100 p-5 dark:border-white/10">
                  <div className="mb-4 flex items-center justify-between">
                    <h6 className="mb-0 dark:text-white">{activeStatus.label} Orders</h6>
                    <span className="rmkr-badge rmkr-badge-info">{visibleOrders.length}</span>
                  </div>

                  {visibleOrders.length ? (
                    <div className="space-y-3">
                      {visibleOrders.map((order) => {
                        const allowedStatuses = getAllowedNextStatuses(order.status);

                        return (
                          <div
                            key={order.id}
                            className="flex flex-col gap-3 rounded-xl bg-gray-50 p-4 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between"
                          >
                            <div className="flex items-center">
                              <div className={`rmkr-swatch mr-3 ${order.product.swatchClass}`} />
                              <div>
                                <p className="mb-0 text-sm font-bold text-slate-700 dark:text-white">{order.id}</p>
                                <p className="mb-0 text-xs text-slate-400">{order.product.name}</p>
                              </div>
                            </div>

                            <div className="text-sm font-semibold text-slate-600 dark:text-white dark:opacity-80">
                              {order.quantity} pcs / {formatCurrency(order.total)}
                            </div>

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
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mb-0 text-sm text-slate-500 dark:text-white dark:opacity-70">
                      No clothing orders are currently marked as {activeStatus.label.toLowerCase()}.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
