import { useEffect, useMemo, useRef, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useProductData } from '../context/ProductContext';
import { formatCurrency } from '../data/clothingCatalog';
import { useOrderData } from '../context/OrderContext';

function buildStatCards(catalogSummary, orderSummary) {
  return [
    {
      title: 'Sales Value',
      value: formatCurrency(catalogSummary.salesValue),
      trend: catalogSummary.totalSold,
      trendColor: 'text-emerald-500',
      detail: 'units sold',
      iconClass: 'ni ni-money-coins',
      iconGradient: 'from-blue-500 to-violet-500',
    },
    {
      title: 'Orders',
      value: orderSummary.orderCount,
      trend: orderSummary.openOrders,
      trendColor: 'text-blue-500',
      detail: 'open orders',
      iconClass: 'ni ni-cart',
      iconGradient: 'from-orange-500 to-yellow-500',
    },
    {
      title: 'Stock Units',
      value: catalogSummary.totalStock,
      trend: catalogSummary.lowStockItems,
      trendColor: catalogSummary.lowStockItems ? 'text-red-600' : 'text-emerald-500',
      detail: 'reorder alerts',
      iconClass: 'ni ni-box-2',
      iconGradient: 'from-emerald-500 to-teal-400',
    },
    {
      title: 'Products',
      value: catalogSummary.productCount,
      trend: orderSummary.unitsOrdered,
      trendColor: 'text-emerald-500',
      detail: 'units in current orders',
      iconClass: 'ni ni-tag',
      iconGradient: 'from-red-600 to-orange-600',
    },
  ];
}

const salesSeries = {
  month: {
    label: 'Month',
    summary: 'Sales value',
    insight: '+18% more revenue tracked this month.',
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [12,12, 18, 15,12, 18, 15, 28, 26, 34, 31, 42],
  },
  week: {
    label: 'Week',
    summary: 'Sales value',
    insight: '+6% more revenue tracked this week.',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [8, 12, 10, 16, 15, 21, 19],
  },
};

const channelStats = [
  { channel: 'Shopify Store', visitors: '1,243', conversion: '5.4%', progress: 78, barClass: 'from-blue-500 to-violet-500' },
  { channel: 'Instagram Ads', visitors: '842', conversion: '4.1%', progress: 63, barClass: 'from-pink-500 to-orange-500' },
  { channel: 'Email Campaign', visitors: '621', conversion: '6.8%', progress: 54, barClass: 'from-emerald-500 to-teal-400' },
  { channel: 'Affiliate Links', visitors: '411', conversion: '3.2%', progress: 31, barClass: 'from-slate-600 to-slate-400' },
];

const statusBadgeClasses = {
  Pending: 'rmkr-badge-neutral',
  Preparing: 'rmkr-badge-info',
  Shipping: 'rmkr-badge-warning',
  Delivered: 'rmkr-badge-success',
  Cancelled: 'rmkr-badge-danger',
};

function buildSalesChart(ChartClass, canvas, dataset) {
  const context = canvas.getContext('2d');
  const fill = context.createLinearGradient(0, 0, 0, 320);
  fill.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
  fill.addColorStop(1, 'rgba(255, 255, 255, 0)');

  return new ChartClass(context, {
    type: 'line',
    data: {
      labels: dataset.labels,
      datasets: [
        {
          label: dataset.summary,
          data: dataset.values,
          tension: 0.4,
          borderWidth: 3,
          borderColor: '#ffffff',
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#ffffff',
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          backgroundColor: fill,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      interaction: {
        intersect: false,
        mode: 'index',
      },
      scales: {
        x: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: 'rgba(255,255,255,0.8)',
            font: {
              size: 11,
              family: 'Open Sans',
            },
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(255,255,255,0.12)',
            drawBorder: false,
            borderDash: [5, 5],
          },
          ticks: {
            color: 'rgba(255,255,255,0.8)',
            padding: 10,
            font: {
              size: 11,
              family: 'Open Sans',
            },
          },
        },
      },
    },
  });
}

function buildOrdersChart(ChartClass, canvas, statusRows) {
  const context = canvas.getContext('2d');
  const fill = context.createLinearGradient(0, 0, 0, 260);
  fill.addColorStop(0, 'rgba(94, 114, 228, 0.95)');
  fill.addColorStop(1, 'rgba(94, 114, 228, 0.55)');

  return new ChartClass(context, {
    type: 'bar',
    data: {
      labels: statusRows.map((status) => status.label),
      datasets: [
        {
          label: 'Orders',
          data: statusRows.map((status) => status.count),
          backgroundColor: fill,
          borderRadius: 12,
          borderSkipped: false,
          maxBarThickness: 26,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
            drawBorder: false,
          },
          ticks: {
            color: '#64748b',
            font: {
              size: 11,
              family: 'Open Sans',
            },
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(148, 163, 184, 0.18)',
            drawBorder: false,
          },
          ticks: {
            color: '#94a3b8',
            padding: 8,
            font: {
              size: 11,
              family: 'Open Sans',
            },
          },
        },
      },
    },
  });
}

export default function Dashboard() {
  const [salesRange, setSalesRange] = useState('month');
  const salesChartCanvasRef = useRef(null);
  const ordersChartCanvasRef = useRef(null);
  const salesChartInstanceRef = useRef(null);
  const ordersChartInstanceRef = useRef(null);
  const { catalogSummary } = useProductData();
  const { deliveryStatusRows, orderRows, orderSummary } = useOrderData();
  const statCards = useMemo(
    () => buildStatCards(catalogSummary, orderSummary),
    [catalogSummary, orderSummary],
  );
  const recentOrders = useMemo(() => orderRows.slice(0, 4), [orderRows]);
  const activeSalesSeries = salesSeries[salesRange];

  useEffect(() => {
    const canvas = salesChartCanvasRef.current;
    if (!canvas) {
      return undefined;
    }

    let isCancelled = false;

    const loadChart = async () => {
      const { default: ChartClass } = await import('chart.js/auto');
      if (isCancelled) {
        return;
      }

      salesChartInstanceRef.current?.destroy();
      salesChartInstanceRef.current = buildSalesChart(ChartClass, canvas, activeSalesSeries);
    };

    loadChart();

    return () => {
      isCancelled = true;
      salesChartInstanceRef.current?.destroy();
      salesChartInstanceRef.current = null;
    };
  }, [activeSalesSeries]);

  useEffect(() => {
    const canvas = ordersChartCanvasRef.current;
    if (!canvas) {
      return undefined;
    }

    let isCancelled = false;

    const loadChart = async () => {
      const { default: ChartClass } = await import('chart.js/auto');
      if (isCancelled) {
        return;
      }

      ordersChartInstanceRef.current?.destroy();
      ordersChartInstanceRef.current = buildOrdersChart(ChartClass, canvas, deliveryStatusRows);
    };

    loadChart();

    return () => {
      isCancelled = true;
      ordersChartInstanceRef.current?.destroy();
      ordersChartInstanceRef.current = null;
    };
  }, [deliveryStatusRows]);

  return (
    <DashboardLayout
      activeItem="Dashboard"
      mainClassName="relative min-h-screen rounded-xl transition-all duration-200 ease-in-out"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-0 h-[25rem] dark:hidden"
        style={{ backgroundColor: '#f7f3e3' }}
      />

      <div className="relative z-10 w-full px-4 pt-4 mx-auto lg:px-5">
        <div className="flex flex-wrap -mx-3">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="w-full max-w-full px-3 mb-4 sm:w-1/2 xl:mb-0 xl:w-1/4"
            >
              <div className="relative flex min-w-0 flex-col break-words rounded-xl bg-white bg-clip-border shadow-xl dark:bg-slate-850 dark:shadow-dark-xl">
                <div className="flex-auto p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="mb-0 text-xs font-semibold uppercase leading-normal text-slate-400 dark:text-white dark:opacity-60">
                        {card.title}
                      </p>
                      <h5 className="mb-1 text-lg font-bold dark:text-white">{card.value}</h5>
                      <p className="mb-0 text-xs dark:text-white dark:opacity-60">
                        <span className={`font-bold ${card.trendColor}`}>{card.trend}</span>{' '}
                        {card.detail}
                      </p>
                    </div>

                    <div className={`inline-flex h-10 w-10 items-center justify-center rounded-circle bg-gradient-to-tl text-white shadow-lg ${card.iconGradient}`}>
                      <i className={`${card.iconClass} text-base`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 w-full px-4 pb-4 pt-3 mx-auto lg:px-5">
        <div className="flex flex-wrap -mx-3 items-start">
          <div className="w-full max-w-full px-3">
            <section
              className="rounded-xl p-4 text-white shadow-xl lg:p-5"
              style={{ background: 'linear-gradient(135deg, #2b2d77 0%, #4b53d3 100%)' }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/70">
                    Overview
                  </p>
                  <h4 className="mb-1 text-xl text-white">{activeSalesSeries.summary}</h4>
                  <p className="mb-0 text-xs text-white/70 sm:text-sm">
                    {activeSalesSeries.insight} Current catalog value: {formatCurrency(catalogSummary.salesValue)}.
                  </p>
                </div>

                <div className="inline-flex self-start rounded-lg bg-white/10 p-1 backdrop-blur-sm">
                  {Object.entries(salesSeries).map(([key, series]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSalesRange(key)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                        salesRange === key
                          ? 'bg-violet-500 text-white shadow-sm'
                          : 'bg-black text-violet-700 hover:bg-white/10 hover:text-white focus:bg-white/20 focus:text-white'
                      }`}
                      aria-pressed={salesRange === key}
                    >
                      {series.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 h-[16rem] md:h-[18rem] xl:h-[19rem]">
                <canvas ref={salesChartCanvasRef} aria-label="Sales trend chart" role="img" />
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full px-4 pb-5 mx-auto lg:px-5">
        <div className="flex flex-wrap -mx-3 items-stretch">
          <div className="w-full max-w-full px-3 mb-4 xl:mb-0 xl:w-4/12">
            <section className="flex h-full flex-col rounded-xl bg-white p-4 shadow-xl dark:bg-slate-850 dark:shadow-dark-xl lg:p-5 xl:h-[19rem]">
              <div className="mb-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Performance
                </p>
                <h4 className="mb-1 text-xl dark:text-white">Total orders</h4>
                <p className="mb-0 text-xs text-slate-500 dark:text-white dark:opacity-70 sm:text-sm">
                  Current pipeline split across each fulfillment stage.
                </p>
              </div>

              <div className="min-h-[10rem] flex-1">
                <canvas ref={ordersChartCanvasRef} aria-label="Order status chart" role="img" />
              </div>
            </section>
          </div>

          <div className="w-full max-w-full px-3 mb-4 xl:mb-0 xl:w-4/12">
            <section className="flex h-full flex-col rounded-xl bg-white p-4 shadow-xl dark:bg-slate-850 dark:shadow-dark-xl lg:p-5 xl:h-[19rem]">
              <div className="mb-3">
                <h6 className="mb-1 dark:text-white">Traffic channels</h6>
                <p className="mb-0 text-xs text-slate-500 dark:text-white dark:opacity-70 sm:text-sm">
                  Where your best converting sessions are coming from.
                </p>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full border-collapse text-slate-500 dark:text-white">
                  <thead>
                    <tr>
                      <th className="border-b border-solid border-slate-100 px-2 py-3 text-left text-xxs font-bold uppercase tracking-none text-slate-400 dark:border-white/10 dark:text-white/70">
                        Channel
                      </th>
                      <th className="border-b border-solid border-slate-100 px-2 py-3 text-left text-xxs font-bold uppercase tracking-none text-slate-400 dark:border-white/10 dark:text-white/70">
                        Visitors
                      </th>
                      <th className="border-b border-solid border-slate-100 px-2 py-3 text-left text-xxs font-bold uppercase tracking-none text-slate-400 dark:border-white/10 dark:text-white/70">
                        Conversion
                      </th>
                      <th className="border-b border-solid border-slate-100 px-2 py-3 text-left text-xxs font-bold uppercase tracking-none text-slate-400 dark:border-white/10 dark:text-white/70">
                        Strength
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {channelStats.map((channel, index) => {
                      const borderClass = index === channelStats.length - 1
                        ? 'border-b-0'
                        : 'border-b dark:border-white/10';

                      return (
                        <tr key={channel.channel}>
                          <td className={`whitespace-nowrap px-2 py-2.5 align-middle ${borderClass}`}>
                            <p className="mb-0 text-sm font-semibold leading-normal dark:text-white">
                              {channel.channel}
                            </p>
                          </td>
                          <td className={`whitespace-nowrap px-2 py-2.5 align-middle ${borderClass}`}>
                            <span className="text-sm leading-normal dark:text-white dark:opacity-70">
                              {channel.visitors}
                            </span>
                          </td>
                          <td className={`whitespace-nowrap px-2 py-2.5 align-middle ${borderClass}`}>
                            <span className="text-sm font-semibold leading-normal dark:text-white dark:opacity-70">
                              {channel.conversion}
                            </span>
                          </td>
                          <td className={`w-full px-2 py-2.5 align-middle ${borderClass}`}>
                            <div className="flex min-w-[9rem] items-center gap-2">
                              <span className="text-xs font-semibold leading-tight dark:text-white dark:opacity-70">
                                {channel.progress}%
                              </span>
                              <div className="h-1.5 w-full rounded-lg bg-slate-100 dark:bg-slate-700">
                                <div
                                  className={`h-full rounded-lg bg-gradient-to-r ${channel.barClass}`}
                                  style={{ width: `${channel.progress}%` }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="w-full max-w-full px-3 xl:w-4/12">
            <section className="flex h-full flex-col rounded-xl bg-white p-4 shadow-xl dark:bg-slate-850 dark:shadow-dark-xl lg:p-5 xl:h-[19rem]">
              <div className="mb-3">
                <h6 className="mb-1 dark:text-white">Recent orders</h6>
                <p className="mb-0 text-xs text-slate-500 dark:text-white dark:opacity-70 sm:text-sm">
                  Latest activity from the order queue.
                </p>
              </div>

              <div className="flex-1 space-y-3 overflow-auto pr-1">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5 dark:border-white/10"
                  >
                    <div>
                      <p className="mb-1 text-sm font-semibold leading-normal dark:text-white">
                        {order.id}
                      </p>
                      <p className="mb-0 text-sm text-slate-500 dark:text-white dark:opacity-70">
                        {order.customer}
                      </p>
                      <p className="mb-0 text-xs text-slate-400">
                        {order.product.name}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="mb-1 text-sm font-semibold leading-normal dark:text-white">
                        {formatCurrency(order.total)}
                      </p>
                      <span className={`rmkr-badge ${statusBadgeClasses[order.status]}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
