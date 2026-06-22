import { useState } from 'react';
import { useProductData } from '../context/ProductContext';

export default function RestockControl({ productId, className = '', buttonLabel = 'Restock' }) {
  const { restockProduct } = useProductData();
  const [quantity, setQuantity] = useState('');
  const parsedQuantity = Number.parseInt(quantity, 10);
  const canRestock = Number.isFinite(parsedQuantity) && parsedQuantity > 0;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!canRestock) {
      return;
    }

    if (restockProduct(productId, parsedQuantity)) {
      setQuantity('');
    }
  };

  return (
    <form className={`flex flex-wrap items-center gap-2 ${className}`} onSubmit={handleSubmit}>
      <input
        aria-label="Restock quantity"
        className="h-9 w-20 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition-all placeholder:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-850 dark:text-white"
        inputMode="numeric"
        min="1"
        placeholder="Qty"
        type="number"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
      />
      <button
        className="h-9 rounded-lg bg-blue-500 px-3 text-xs font-bold text-white transition-all hover:-translate-y-px hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:hover:translate-y-0"
        disabled={!canRestock}
        type="submit"
      >
        {buttonLabel}
      </button>
    </form>
  );
}
