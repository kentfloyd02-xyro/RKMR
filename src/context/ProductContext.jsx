import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clothingProducts,
  getCatalogSummary,
  getCategoryTotals,
  getTopProduct,
} from '../data/clothingCatalog';

const PRODUCT_STORAGE_KEY = 'rmkr-clothing-products';
const ProductContext = createContext(null);

const getProductStatus = (product) =>
  product.stock <= product.reorderPoint ? 'Low Stock' : 'Active';

const normalizeProduct = (product) => {
  const stock = Math.max(0, Number.parseInt(product.stock, 10) || 0);
  const price = Math.max(0, Number.parseFloat(product.price) || 0);
  const sold = Math.max(0, Number.parseInt(product.sold, 10) || 0);
  const reorderPoint = Math.max(0, Number.parseInt(product.reorderPoint, 10) || 0);

  return {
    ...product,
    price,
    reorderPoint,
    sold,
    stock,
    status: getProductStatus({ ...product, reorderPoint, stock }),
  };
};

const mergeStoredProducts = (storedProducts) => {
  const defaultProductIds = new Set(clothingProducts.map((product) => product.id));
  const defaultProducts = clothingProducts.map((product) => {
    const storedProduct = storedProducts.find((item) => item?.id === product.id);
    return normalizeProduct({ ...product, ...(storedProduct || {}) });
  });
  const customProducts = storedProducts
    .filter((product) => product?.id && !defaultProductIds.has(product.id))
    .map(normalizeProduct);

  return [...defaultProducts, ...customProducts];
};

const readStoredProducts = () => {
  if (typeof window === 'undefined') {
    return clothingProducts.map(normalizeProduct);
  }

  const storedProducts = window.localStorage.getItem(PRODUCT_STORAGE_KEY);

  if (!storedProducts) {
    return clothingProducts.map(normalizeProduct);
  }

  try {
    const parsedProducts = JSON.parse(storedProducts);

    if (Array.isArray(parsedProducts) && parsedProducts.length) {
      return mergeStoredProducts(parsedProducts);
    }
  } catch (error) {
    window.localStorage.removeItem(PRODUCT_STORAGE_KEY);
  }

  return clothingProducts.map(normalizeProduct);
};

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(readStoredProducts);

  const addProduct = useCallback((product) => {
    const id = product.id?.trim().toUpperCase();
    const name = product.name?.trim();
    const category = product.category?.trim();

    if (!id || !name || !category) {
      return false;
    }

    if (products.some((currentProduct) => currentProduct.id === id)) {
      return false;
    }

    setProducts((currentProducts) => [
      ...currentProducts,
      normalizeProduct({
        ...product,
        id,
        name,
        category,
        color: product.color?.trim() || 'Assorted',
        location: product.location?.trim() || 'Unassigned',
        sizeRun: product.sizeRun?.trim() || 'One Size',
        sold: 0,
        swatchClass: product.swatchClass || 'from-blue-500 to-violet-500',
      }),
    ]);

    return true;
  }, [products]);

  const restockProduct = useCallback((productId, quantity) => {
    const restockQuantity = Number.parseInt(quantity, 10);

    if (!Number.isFinite(restockQuantity) || restockQuantity <= 0) {
      return false;
    }

    if (!products.some((product) => product.id === productId)) {
      return false;
    }

    setProducts((currentProducts) => {
      return currentProducts.map((product) => {
        if (product.id !== productId) {
          return product;
        }

        return normalizeProduct({
          ...product,
          stock: product.stock + restockQuantity,
        });
      });
    });

    return true;
  }, [products]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
    }
  }, [products]);

  const value = useMemo(() => ({
    addProduct,
    catalogSummary: getCatalogSummary(products),
    categoryRows: getCategoryTotals(products),
    products,
    restockProduct,
    topProduct: getTopProduct(products),
  }), [addProduct, products, restockProduct]);

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}

export function useProductData() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error('useProductData must be used within a ProductProvider');
  }

  return context;
}
