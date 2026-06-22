import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useProductData } from '../context/ProductContext';
import { formatCurrency } from '../data/clothingCatalog';

const initialProductForm = {
  category: 'Tops',
  color: '',
  location: '',
  name: '',
  price: '',
  reorderPoint: '',
  sizeRun: '',
  stock: '',
  swatchClass: 'from-blue-500 to-violet-500',
};

const categoryOptions = ['Tops', 'Outerwear', 'Bottoms', 'Accessories'];

const swatchOptions = [
  { label: 'Blue violet', value: 'from-blue-500 to-violet-500' },
  { label: 'Slate gray', value: 'from-slate-900 to-gray-500' },
  { label: 'Emerald lime', value: 'from-emerald-900 to-lime-600' },
  { label: 'Sky blue', value: 'from-blue-900 to-sky-500' },
  { label: 'Rose orange', value: 'from-rose-500 to-orange-500' },
  { label: 'Amber stone', value: 'from-amber-100 to-stone-500' },
];

function createProductId(name, products) {
  const slug = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 8) || 'ITEM';
  let counter = products.length + 1;
  let productId = '';

  do {
    productId = `RMKR-${slug}-${String(counter).padStart(2, '0')}`;
    counter += 1;
  } while (products.some((product) => product.id === productId));

  return productId;
}

function ProductField({ label, className = '', ...inputProps }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-xs font-bold uppercase text-slate-400">{label}</span>
      <input
        className="focus:shadow-primary-outline w-full rounded-lg border border-solid border-gray-300 bg-white bg-clip-padding px-3 py-2 text-sm text-gray-700 transition-all placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:bg-slate-850 dark:text-white"
        {...inputProps}
      />
    </label>
  );
}

function ProductSelect({ label, children, ...selectProps }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase text-slate-400">{label}</span>
      <select
        className="focus:shadow-primary-outline w-full rounded-lg border border-solid border-gray-300 bg-white bg-clip-padding px-3 py-2 text-sm text-gray-700 transition-all focus:border-blue-500 focus:outline-none dark:bg-slate-850 dark:text-white"
        {...selectProps}
      >
        {children}
      </select>
    </label>
  );
}

function StatCard({ iconClass, label, value, note }) {
  return (
    <div className="rmkr-stat-col-four">
      <div className="rmkr-card relative flex min-w-0 flex-col break-words">
        <div className="flex-auto p-4">
          <div className="flex flex-row -mx-3">
            <div className="flex-none w-2/3 max-w-full px-3">
              <p className="rmkr-stat-label">{label}</p>
              <h5 className="rmkr-stat-value">{value}</h5>
              <p className="rmkr-muted">{note}</p>
            </div>
            <div className="px-3 text-right basis-1/3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-circle bg-gradient-to-tl from-blue-500 to-violet-500 text-white">
                <i className={`${iconClass} text-lg`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Product() {
  const { addProduct, catalogSummary: summary, products } = useProductData();
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [productForm, setProductForm] = useState(initialProductForm);
  const [formError, setFormError] = useState('');

  const updateProductForm = (event) => {
    const { name, value } = event.target;

    setProductForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  };

  const resetProductForm = () => {
    setProductForm(initialProductForm);
    setFormError('');
  };

  const handleAddProduct = (event) => {
    event.preventDefault();

    const price = Number.parseFloat(productForm.price);
    const stock = Number.parseInt(productForm.stock, 10);
    const reorderPoint = Number.parseInt(productForm.reorderPoint, 10);

    if (!productForm.name.trim()) {
      setFormError('Product name is required.');
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Price must be greater than zero.');
      return;
    }

    if (!Number.isFinite(stock) || stock < 0) {
      setFormError('Stock must be zero or higher.');
      return;
    }

    const wasAdded = addProduct({
      ...productForm,
      id: createProductId(productForm.name, products),
      price,
      reorderPoint: Number.isFinite(reorderPoint) ? reorderPoint : 10,
      stock,
    });

    if (!wasAdded) {
      setFormError('Unable to add this product.');
      return;
    }

    resetProductForm();
    setIsAddFormOpen(false);
  };

  return (
    <DashboardLayout activeItem="Product" pageTitle="Product">
      <div className="rmkr-page">
        <div className="rmkr-card mb-6 overflow-hidden">
          <div
            className="relative min-h-64 bg-cover bg-center p-6"
            style={{
              backgroundImage:
                "linear-gradient(rgba(17, 24, 39, 0.72), rgba(30, 41, 59, 0.64)), url('/assets/img/bg-image-clothing.jpg')",
            }}
          >
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-white opacity-80">
                  Clothing Brand Catalog
                </p>
                <h3 className="mb-3 text-white">RMKR Apparel Products</h3>
                <p className="mb-0 text-sm leading-relaxed text-white opacity-80">
                  Six active clothing items for the store collection, with pricing, size runs, stock, and sales tracked in one place.
                </p>
              </div>

              <button
                type="button"
                className="inline-flex items-center justify-center self-start rounded-lg bg-white px-4 py-2 text-sm font-bold text-blue-500 shadow-md transition-all hover:-translate-y-px hover:shadow-lg"
                onClick={() => {
                  setIsAddFormOpen(true);
                  setFormError('');
                }}
              >
                <i className="ni ni-fat-add mr-2" />
                Add product
              </button>
            </div>
          </div>
        </div>

        {isAddFormOpen ? (
          <form className="rmkr-card mb-6 p-5" onSubmit={handleAddProduct}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h6 className="mb-0 dark:text-white">Add product</h6>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:bg-slate-100 dark:border-white/10 dark:bg-slate-850 dark:text-white"
                aria-label="Close add product form"
                onClick={() => {
                  resetProductForm();
                  setIsAddFormOpen(false);
                }}
              >
                <span aria-hidden="true" className="text-sm font-bold leading-none">X</span>
              </button>
            </div>

            {formError ? (
              <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-red-600">
                {formError}
              </p>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <ProductField
                label="Product name"
                name="name"
                placeholder="New hoodie"
                type="text"
                value={productForm.name}
                onChange={updateProductForm}
              />
              <ProductSelect
                label="Category"
                name="category"
                value={productForm.category}
                onChange={updateProductForm}
              >
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </ProductSelect>
              <ProductField
                label="Price"
                min="1"
                name="price"
                placeholder="950"
                type="number"
                value={productForm.price}
                onChange={updateProductForm}
              />
              <ProductField
                label="Stock"
                min="0"
                name="stock"
                placeholder="24"
                type="number"
                value={productForm.stock}
                onChange={updateProductForm}
              />
              <ProductField
                label="Reorder point"
                min="0"
                name="reorderPoint"
                placeholder="10"
                type="number"
                value={productForm.reorderPoint}
                onChange={updateProductForm}
              />
              <ProductField
                label="Sizes"
                name="sizeRun"
                placeholder="S-XL"
                type="text"
                value={productForm.sizeRun}
                onChange={updateProductForm}
              />
              <ProductField
                label="Color"
                name="color"
                placeholder="Black"
                type="text"
                value={productForm.color}
                onChange={updateProductForm}
              />
              <ProductField
                label="Location"
                name="location"
                placeholder="Rack A3"
                type="text"
                value={productForm.location}
                onChange={updateProductForm}
              />
            </div>

            <div className="mt-4">
              <span className="mb-2 block text-xs font-bold uppercase text-slate-400">Swatch</span>
              <div className="flex flex-wrap gap-2">
                {swatchOptions.map((swatch) => (
                  <button
                    key={swatch.value}
                    type="button"
                    className={`h-9 w-9 rounded-lg bg-gradient-to-tl transition-all ${
                      productForm.swatchClass === swatch.value
                        ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-850'
                        : 'hover:-translate-y-px'
                    } ${swatch.value}`}
                    aria-label={swatch.label}
                    onClick={() => setProductForm((currentForm) => ({
                      ...currentForm,
                      swatchClass: swatch.value,
                    }))}
                  />
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-500 transition-all hover:bg-slate-100 dark:border-white/10 dark:bg-slate-850 dark:text-white"
                onClick={() => {
                  resetProductForm();
                  setIsAddFormOpen(false);
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center rounded-lg bg-blue-500 px-4 py-2 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-px hover:bg-blue-600 hover:shadow-lg"
              >
                <i className="ni ni-check-bold mr-2" />
                Save product
              </button>
            </div>
          </form>
        ) : null}

        <div className="rmkr-stat-grid">
          <StatCard iconClass="ni ni-box-2" label="Products" value={summary.productCount} note="clothing items only" />
          <StatCard iconClass="ni ni-tag" label="Sold Units" value={summary.totalSold} note="all-time catalog sales" />
          <StatCard iconClass="ni ni-money-coins" label="Sales Value" value={formatCurrency(summary.salesValue)} note="from tracked products" />
          <StatCard iconClass="ni ni-notification-70" label="Low Stock" value={summary.lowStockItems} note="needs reorder soon" />
        </div>

        <div className="flex flex-wrap -mx-3">
          {products.map((product) => (
            <div key={product.id} className="mb-6 w-full max-w-full px-3 md:w-1/2 xl:w-1/3">
              <div className="rmkr-card h-full">
                <div className={`h-2 rounded-t-2xl bg-gradient-to-r ${product.swatchClass}`} />
                <div className="p-5">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">{product.id}</p>
                      <h5 className="mb-1 text-base font-bold dark:text-white">{product.name}</h5>
                      <p className="mb-0 text-sm text-slate-500 dark:text-white dark:opacity-70">{product.category}</p>
                    </div>
                    <div className={`rmkr-swatch-lg ${product.swatchClass}`} aria-hidden="true" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-slate-400">Price</p>
                      <p className="mb-0 font-bold text-slate-700 dark:text-white">{formatCurrency(product.price)}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-slate-400">Stock</p>
                      <p className="mb-0 font-bold text-slate-700 dark:text-white">{product.stock} pcs</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-slate-400">Sizes</p>
                      <p className="mb-0 text-slate-600 dark:text-white dark:opacity-80">{product.sizeRun}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-slate-400">Color</p>
                      <p className="mb-0 text-slate-600 dark:text-white dark:opacity-80">{product.color}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/10">
                    <span className={`rmkr-badge ${
                      product.status === 'Low Stock'
                        ? 'rmkr-badge-danger'
                        : 'rmkr-badge-success'
                    }`}>
                      {product.status}
                    </span>
                    <span className="text-sm font-semibold text-slate-500 dark:text-white dark:opacity-70">
                      {product.sold} sold
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
