import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  canUpdateOrderStatus,
  clothingOrders,
  getAllowedNextStatuses,
  getDeliveryStatusRows,
  getOrderRows,
  getOrderSummary,
} from '../data/clothingCatalog';

const ORDER_STORAGE_KEY = 'rmkr-clothing-orders';
const OrderContext = createContext(null);

const readStoredOrders = () => {
  if (typeof window === 'undefined') {
    return clothingOrders;
  }

  const storedOrders = window.localStorage.getItem(ORDER_STORAGE_KEY);

  if (!storedOrders) {
    return clothingOrders;
  }

  try {
    const parsedOrders = JSON.parse(storedOrders);

    if (Array.isArray(parsedOrders) && parsedOrders.length) {
      return parsedOrders;
    }
  } catch (error) {
    window.localStorage.removeItem(ORDER_STORAGE_KEY);
  }

  return clothingOrders;
};

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(readStoredOrders);

  const updateOrderStatus = useCallback((orderId, nextStatus) => {
    let wasUpdated = false;

    setOrders((currentOrders) => {
      const nextOrders = currentOrders.map((order) => {
        if (order.id !== orderId || !canUpdateOrderStatus(order.status, nextStatus)) {
          return order;
        }

        wasUpdated = true;
        return {
          ...order,
          status: nextStatus,
        };
      });

      if (typeof window !== 'undefined' && wasUpdated) {
        window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(nextOrders));
      }

      return nextOrders;
    });

    return wasUpdated;
  }, []);

  const value = useMemo(() => ({
    deliveryStatusRows: getDeliveryStatusRows(orders),
    getAllowedNextStatuses,
    orderRows: getOrderRows(orders),
    orderSummary: getOrderSummary(orders),
    orders,
    updateOrderStatus,
  }), [orders, updateOrderStatus]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrderData() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error('useOrderData must be used within an OrderProvider');
  }

  return context;
}
