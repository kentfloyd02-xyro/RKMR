import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const primaryItems = [
  { label: 'Dashboard', href: '/dashboard', iconClass: 'ni ni-tv-2', iconColor: 'text-blue-500' },
  { label: 'Order', href: '/order', iconClass: 'ni ni-credit-card', iconColor: 'text-blue-500' },
  { label: 'Product', href: '/product', iconClass: 'ni ni-credit-card', iconColor: 'text-blue-500' },
  { label: 'Inventory', href: '/inventory', iconClass: 'ni ni-credit-card', iconColor: 'text-blue-500' },
  { label: 'Report', href: '/report', iconClass: 'ni ni-credit-card', iconColor: 'text-blue-500' },
  {
    label: 'Delivery Status',
    href: '/delivery-status',
    iconClass: 'ni ni-calendar-grid-58',
    iconColor: 'text-blue-500',
    children: [
      { label: 'Pending', status: 'pending', href: '/delivery-status?status=pending' },
      { label: 'Preparing', status: 'preparing', href: '/delivery-status?status=preparing' },
      { label: 'Shipping', status: 'shipping', href: '/delivery-status?status=shipping' },
      { label: 'Delivered', status: 'delivered', href: '/delivery-status?status=delivered' },
      { label: 'Cancelled', status: 'cancelled', href: '/delivery-status?status=cancelled' },
    ],
  },
];

const accountItems = [
  { label: 'Profile', href: '/profile', iconClass: 'ni ni-single-02', iconColor: 'text-blue-500' },
];

function SidebarLink({ item, activeItem, onSelect }) {
  const isActive = item.label === activeItem;
  const className = [
    'py-2.7 text-sm ease-nav-brand my-0 flex items-center whitespace-nowrap px-4 transition-colors',
    isActive
      ? 'bg-blue-500/13 font-semibold text-slate-500 dark:text-white dark:opacity-80'
      : 'dark:text-white dark:opacity-80',
  ].join(' ');

  if (item.href.startsWith('/')) {
    return (
      <li className="mt-0.5 w-full">
        <NavLink className={className} to={item.href} onClick={onSelect}>
          <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-center stroke-0 text-center xl:p-2.5">
            <i className={`relative top-0 text-sm leading-normal ${item.iconColor} ${item.iconClass}`} />
          </div>
          <span className="ml-1 duration-300 opacity-100 pointer-events-none ease">{item.label}</span>
        </NavLink>
      </li>
    );
  }

  return (
    <li className="mt-0.5 w-full">
      <a className={className} href={item.href} onClick={onSelect}>
        <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-center stroke-0 text-center xl:p-2.5">
          <i className={`relative top-0 text-sm leading-normal ${item.iconColor} ${item.iconClass}`} />
        </div>
        <span className="ml-1 duration-300 opacity-100 pointer-events-none ease">{item.label}</span>
      </a>
    </li>
  );
}

function SidebarDropdown({ item, activeItem, currentStatus, isOpen, onToggle, onSelect }) {
  const isParentActive = item.label === activeItem;
  const buttonClassName = [
    'py-2.7 text-sm ease-nav-brand my-0 flex w-full items-center justify-between whitespace-nowrap px-4 text-left transition-colors',
    isParentActive
      ? 'bg-blue-500/13 font-semibold text-slate-500 dark:text-white dark:opacity-80'
      : 'dark:text-white dark:opacity-80',
  ].join(' ');

  return (
    <li className="mt-0.5 w-full">
      <button
        type="button"
        className={buttonClassName}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="delivery-status-menu"
      >
        <div className="flex items-center">
          <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-center stroke-0 text-center xl:p-2.5">
            <i className={`relative top-0 text-sm leading-normal ${item.iconColor} ${item.iconClass}`} />
          </div>
          <span className="ml-1 duration-300 opacity-100 ease">{item.label}</span>
        </div>

        <svg
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 dark:text-white ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <div
        id="delivery-status-menu"
        className={`overflow-hidden transition-all duration-200 ease-in-out ${isOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <ul className="space-y-1 px-4 pb-2 pl-14 pt-1">
          {item.children.map((child) => {
            const isChildActive = currentStatus === child.status;
            const childClassName = [
              'flex items-center rounded-lg px-3 py-2 text-sm transition-colors',
              isChildActive
                ? 'bg-blue-500/13 font-semibold text-blue-500 dark:text-white'
                : 'text-slate-500 hover:bg-slate-100 dark:text-white dark:opacity-80 dark:hover:bg-white/5',
            ].join(' ');

            return (
              <li key={child.status}>
                <Link to={child.href} className={childClassName} onClick={onSelect}>
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export default function Sidebar({
  activeItem = 'Dashboard',
  isOpen = true,
  onClose = () => {},
  onSelectItem = () => {},
}) {
  const location = useLocation();
  const currentStatus = location.pathname === '/delivery-status'
    ? new URLSearchParams(location.search).get('status')
    : null;
  const [isDeliveryStatusMenuOpen, setIsDeliveryStatusMenuOpen] = useState(location.pathname === '/delivery-status');

  useEffect(() => {
    if (location.pathname === '/delivery-status') {
      setIsDeliveryStatusMenuOpen(true);
    }
  }, [location.pathname]);

  const sidebarClassName = [
    'fixed inset-y-0 left-0 block w-full max-w-64 border-0 bg-white p-0 antialiased shadow-none transition-transform duration-200 ease-nav-brand dark:bg-slate-850 dark:shadow-none z-990',
    isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full',
  ].join(' ');

  return (
    <>
      {/* sidenav  */}
      <aside className={sidebarClassName} aria-expanded="false">
        <div className="h-19">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-0 right-0 p-4 text-slate-400 opacity-50 transition-opacity hover:opacity-100 dark:text-white"
            aria-label="Close sidebar"
          >
            <i className="fas fa-times" />
          </button>
          <a className="block px-8 py-6 m-0 text-sm whitespace-nowrap text-blue-500 dark:text-white" href="https://demos.creative-tim.com/argon-dashboard-tailwind/pages/dashboard.html" target="_blank" rel="noreferrer">
            <img src="/assets/img/logo-ct-dark.png" className="inline h-full max-w-full transition-all duration-200 dark:hidden ease-nav-brand max-h-8" alt="main_logo" />
            <img src="/assets/img/logo-ct.png" className="hidden h-full max-w-full transition-all duration-200 dark:inline ease-nav-brand max-h-8" alt="main_logo" />
            <span className="ml-1 font-semibold transition-all duration-200 ease-nav-brand">Argon Dashboard 2</span>
          </a>
        </div>

        <hr className="h-px mt-0 bg-transparent bg-gradient-to-r from-transparent via-black/40 to-transparent dark:bg-gradient-to-r dark:from-transparent dark:via-white dark:to-transparent" />

        <div className="items-center block w-auto max-h-screen overflow-auto h-sidenav grow basis-full">
          <ul className="flex flex-col pl-0 mb-0">
            {primaryItems.map((item) => (
              item.children ? (
                <SidebarDropdown
                  key={item.label}
                  item={item}
                  activeItem={activeItem}
                  currentStatus={currentStatus}
                  isOpen={isDeliveryStatusMenuOpen}
                  onToggle={() => setIsDeliveryStatusMenuOpen((current) => !current)}
                  onSelect={onSelectItem}
                />
              ) : (
                <SidebarLink key={item.label} item={item} activeItem={activeItem} onSelect={onSelectItem} />
              )
            ))}

            <li className="w-full mt-4">
              <h6 className="pl-6 ml-2 text-xs font-bold leading-tight uppercase opacity-60 dark:text-white">Account pages</h6>
            </li>

            {accountItems.map((item) => (
              <SidebarLink key={item.label} item={item} activeItem={activeItem} onSelect={onSelectItem} />
            ))}
          </ul>
        </div>

       
      </aside>
      {/* end sidenav */}
    </>
  );
}
