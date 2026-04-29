import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getProducts, initProducts } from '../constants';
import { CatalogProduct, normalizeProducts } from '../utils/shopHelpers';

type ProductContextType = {
  products: CatalogProduct[];
  loading: boolean;
  error: string | null;
  loadProducts: () => Promise<void>;
};

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isInitializedRef = useRef(false);
  const retryCountRef = useRef(0);
  const MAX_RETRIES = 2;

  const loadProducts = useCallback(async () => {
    if (isInitializedRef.current) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await initProducts();
      const productsData = normalizeProducts(getProducts());

      if (!productsData.length) {
        setError('No products found');
      }

      setProducts(productsData);
      isInitializedRef.current = true;
    } catch (err: any) {
      console.error('ProductContext load error:', err);

      if (retryCountRef.current < MAX_RETRIES) {
        retryCountRef.current += 1;
        setTimeout(() => loadProducts(), 1000);
        return;
      }

      setError(err?.message || 'Failed to load products');
      setProducts(normalizeProducts(getProducts()));
      isInitializedRef.current = true;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <ProductContext.Provider value={{ products, loading, error, loadProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
