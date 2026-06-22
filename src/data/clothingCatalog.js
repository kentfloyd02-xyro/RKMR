export const clothingProducts = [
  {
    id: 'RMKR-TEE-01',
    name: 'RMKR Logo Tee',
    category: 'Tops',
    color: 'Black / White',
    sizeRun: 'S-XL',
    price: 650,
    stock: 48,
    sold: 86,
    reorderPoint: 20,
    status: 'Active',
    location: 'Rack A1',
    swatchClass: 'from-slate-900 to-gray-500',
  },
  {
    id: 'RMKR-HDY-02',
    name: 'Oversized Hoodie',
    category: 'Outerwear',
    color: 'Ash Gray',
    sizeRun: 'M-XXL',
    price: 1450,
    stock: 22,
    sold: 51,
    reorderPoint: 18,
    status: 'Active',
    location: 'Rack B2',
    swatchClass: 'from-gray-500 to-slate-300',
  },
  {
    id: 'RMKR-CGO-03',
    name: 'Cargo Utility Pants',
    category: 'Bottoms',
    color: 'Olive',
    sizeRun: '28-36',
    price: 1200,
    stock: 16,
    sold: 34,
    reorderPoint: 18,
    status: 'Low Stock',
    location: 'Rack C1',
    swatchClass: 'from-emerald-900 to-lime-600',
  },
  {
    id: 'RMKR-DNM-04',
    name: 'Denim Coach Jacket',
    category: 'Outerwear',
    color: 'Washed Blue',
    sizeRun: 'S-XL',
    price: 1850,
    stock: 10,
    sold: 23,
    reorderPoint: 12,
    status: 'Low Stock',
    location: 'Rack B1',
    swatchClass: 'from-blue-900 to-sky-500',
  },
  {
    id: 'RMKR-TNK-05',
    name: 'Ribbed Tank Top',
    category: 'Tops',
    color: 'Cream',
    sizeRun: 'XS-L',
    price: 420,
    stock: 64,
    sold: 72,
    reorderPoint: 24,
    status: 'Active',
    location: 'Rack A2',
    swatchClass: 'from-stone-200 to-zinc-400',
  },
  {
    id: 'RMKR-TOT-06',
    name: 'Canvas Tote Bag',
    category: 'Accessories',
    color: 'Natural',
    sizeRun: 'One Size',
    price: 380,
    stock: 75,
    sold: 49,
    reorderPoint: 25,
    status: 'Active',
    location: 'Shelf D1',
    swatchClass: 'from-amber-100 to-stone-500',
  },
];

export const clothingOrders = [
  {
    id: 'ORD-1008',
    customer: 'Mika Santos',
    productId: 'RMKR-TEE-01',
    quantity: 2,
    status: 'Preparing',
    channel: 'Online',
    date: 'Jun 22, 2026',
  },
  {
    id: 'ORD-1007',
    customer: 'Ryan Cruz',
    productId: 'RMKR-HDY-02',
    quantity: 1,
    status: 'Shipping',
    channel: 'Online',
    date: 'Jun 22, 2026',
  },
  {
    id: 'ORD-1006',
    customer: 'Aly Reyes',
    productId: 'RMKR-CGO-03',
    quantity: 1,
    status: 'Pending',
    channel: 'Store',
    date: 'Jun 21, 2026',
  },
  {
    id: 'ORD-1005',
    customer: 'Ken Molina',
    productId: 'RMKR-TNK-05',
    quantity: 3,
    status: 'Delivered',
    channel: 'Store',
    date: 'Jun 21, 2026',
  },
  {
    id: 'ORD-1004',
    customer: 'Lea Navarro',
    productId: 'RMKR-TOT-06',
    quantity: 2,
    status: 'Delivered',
    channel: 'Online',
    date: 'Jun 20, 2026',
  },
];

export const deliveryStatuses = [
  {
    key: 'pending',
    label: 'Pending',
    description: 'Waiting for approval before dispatch starts.',
  },
  {
    key: 'preparing',
    label: 'Preparing',
    description: 'Being packed and checked before shipment.',
  },
  {
    key: 'shipping',
    label: 'Shipping',
    description: 'Already out for transit to the customer.',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    description: 'Finished deliveries received successfully.',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    description: 'Stopped before the delivery could be completed.',
  },
];

export const orderStatusFlow = {
  Pending: ['Preparing', 'Cancelled'],
  Preparing: ['Shipping'],
  Shipping: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export const getProductById = (productId, products = clothingProducts) =>
  products.find((product) => product.id === productId);

export const formatCurrency = (amount) =>
  `PHP ${amount.toLocaleString('en-US')}`;

export const getAllowedNextStatuses = (status) => orderStatusFlow[status] || [];

export const canUpdateOrderStatus = (currentStatus, nextStatus) =>
  getAllowedNextStatuses(currentStatus).includes(nextStatus);

export const getOrderRows = (orders = clothingOrders, products = clothingProducts) =>
  orders.map((order) => {
    const product = getProductById(order.productId, products);

    return {
      ...order,
      product,
      total: product ? product.price * order.quantity : 0,
    };
  });

export const getOrderSummary = (orders = clothingOrders) => {
  const orderRows = getOrderRows(orders);
  const revenue = orderRows.reduce((total, order) => total + order.total, 0);
  const openOrders = orderRows.filter(
    (order) => !['Delivered', 'Cancelled'].includes(order.status),
  ).length;
  const unitsOrdered = orderRows.reduce((total, order) => total + order.quantity, 0);

  return {
    openOrders,
    orderCount: orderRows.length,
    revenue,
    unitsOrdered,
  };
};

export const getDeliveryStatusRows = (orders = clothingOrders) => {
  const counts = orders.reduce((currentCounts, order) => {
    const statusKey = order.status.toLowerCase();

    return {
      ...currentCounts,
      [statusKey]: (currentCounts[statusKey] || 0) + 1,
    };
  }, {});

  return deliveryStatuses.map((status) => ({
    ...status,
    count: counts[status.key] || 0,
  }));
};

export const getCategoryTotals = (products = clothingProducts) =>
  Object.entries(
    products.reduce((totals, product) => {
      const current = totals[product.category] || { sold: 0, value: 0 };

      return {
        ...totals,
        [product.category]: {
          sold: current.sold + product.sold,
          value: current.value + product.sold * product.price,
        },
      };
    }, {}),
  );

export const getTopProduct = (products = clothingProducts) =>
  [...products].sort((first, second) => second.sold - first.sold)[0];

export const getCatalogSummary = (products = clothingProducts) => {
  const totalStock = products.reduce((total, product) => total + product.stock, 0);
  const totalSold = products.reduce((total, product) => total + product.sold, 0);
  const inventoryValue = products.reduce(
    (total, product) => total + product.stock * product.price,
    0,
  );
  const salesValue = products.reduce(
    (total, product) => total + product.sold * product.price,
    0,
  );
  const lowStockItems = products.filter(
    (product) => product.stock <= product.reorderPoint,
  ).length;

  return {
    inventoryValue,
    lowStockItems,
    productCount: products.length,
    salesValue,
    totalSold,
    totalStock,
  };
};
