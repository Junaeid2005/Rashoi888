import React from 'react';
import { CalendarCheck, ShoppingBag, Clock } from 'lucide-react';
import { MAINTENANCE_MODE } from '../../config/maintenance';

interface MobileStickyActionBarProps {
  isVisible: boolean;
  currentView: string;
  itemCount: number;
  onBookTable: () => void;
  onOrderNow: () => void;
}

export const MobileStickyActionBar: React.FC<MobileStickyActionBarProps> = ({
  isVisible,
  currentView,
  itemCount,
  onBookTable,
  onOrderNow,
}) => {
  if (!isVisible) return null;

  const orderLabel =
    MAINTENANCE_MODE
      ? 'View Menu'
      : currentView === 'menu' && itemCount > 0
        ? `Order Now (${itemCount})`
        : 'Order Now';

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#140E11]/95 backdrop-blur-md border-t border-[#A51C30]/45 shadow-[0_-10px_30px_rgba(0,0,0,0.65)] px-3 sm:px-6 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] animate-in slide-in-from-bottom-4 fade-in duration-200"
      role="region"
      aria-label="Quick table booking and takeaway order actions"
    >
      <div className="max-w-xl mx-auto grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onBookTable}
          className={`min-h-[46px] px-3 sm:px-4 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md ${
            MAINTENANCE_MODE
              ? 'bg-[#24181D] hover:bg-[#312027] text-amber-200 border border-amber-400/45'
              : 'bg-[#21171C] hover:bg-[#2C1E25] text-[#FFFFFF] border border-[#A51C30]/55'
          }`}
        >
          {MAINTENANCE_MODE ? (
            <Clock className="w-4 h-4 text-amber-300 shrink-0" />
          ) : (
            <CalendarCheck className="w-4 h-4 text-[#E23D5B] shrink-0" />
          )}
          <span className="truncate">
            {MAINTENANCE_MODE ? 'Booking Soon' : 'Book a Table'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOrderNow}
          className="nav-burgundy-btn min-h-[46px] px-3 sm:px-4 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg"
        >
          <ShoppingBag className="w-4 h-4 text-[#FFFFFF] shrink-0" />
          <span className="truncate">{orderLabel}</span>
        </button>
      </div>
    </div>
  );
};
