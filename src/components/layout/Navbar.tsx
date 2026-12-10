import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  ShoppingBag,
  User as UserIcon,
  Menu as MenuIcon,
  X,
  CalendarCheck,
  LogOut,
  ShieldAlert,
  ChevronDown,
  Wrench,
  Clock
} from 'lucide-react';
import { MAINTENANCE_MODE } from '../../config/maintenance';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenBooking: () => void;
  onOpenUserModal: () => void;
  onOpenOrders?: () => void;
  mobileMenuOpen: boolean;
  onOpenMobileMenu: () => void;
  onCloseMobileMenu: (options?: { skipHistoryBack?: boolean }) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenBooking,
  onOpenUserModal,
  onOpenOrders,
  mobileMenuOpen,
  onOpenMobileMenu,
  onCloseMobileMenu,
}) => {
  const { user, isAdmin, signInWithGoogle, signOut } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Us' },
    { id: 'menu', label: 'Menu' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (viewId: string) => {
    if (mobileMenuOpen) {
      // Never call window.history.back() right before navigating, or queued popstate will revert currentView
      onCloseMobileMenu({ skipHistoryBack: true });
    }
    setCurrentView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#070707]/95 backdrop-blur-md border-b border-[#800020]/30 shadow-2xl'
            : 'bg-gradient-to-b from-black/95 to-black/75'
        }`}
      >
        {MAINTENANCE_MODE && (
          <div className="bg-gradient-to-r from-[#4B0013] via-[#800020] to-[#4B0013] border-b border-amber-400/45 text-white px-3 py-2 text-center shadow-md">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-medium">
              <span className="inline-flex items-center space-x-1.5 font-bold uppercase tracking-wider text-amber-300">
                <Wrench className="w-3.5 h-3.5 shrink-0" />
                <span>Website Under Maintenance</span>
              </span>
              <span className="hidden sm:inline text-white/40">•</span>
              <span className="text-[#F5EAE2]">
                Browse our website &amp; menu freely — Online Ordering, Takeaway &amp; Table Booking are{' '}
                <strong className="text-amber-300 font-semibold">Coming Soon</strong>.
              </span>
            </div>
          </div>
        )}
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-300 ${
            isScrolled ? 'py-3' : 'py-4'
          }`}
        >
          
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center space-x-3 text-left group transition-transform duration-200 cursor-pointer"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 group-hover:scale-105 transition-transform duration-200 flex items-center justify-center">
              <img
                src="/images/rashoi_official_logo.png?v=2"
                alt="Rashoi Official Logo"
                className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(165,28,48,0.35)]"
              />
            </div>
            <div className="flex flex-col items-start">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-widest text-[#FFFFFF] group-hover:text-[#F5C6D0] transition-colors leading-tight">
                RASHOI
              </span>
              <span className="text-[8px] sm:text-[9px] tracking-[0.28em] text-[#A51C30] uppercase font-sans font-semibold">
                THE INDIAN KITCHEN
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => {
              const isActive = currentView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`relative text-xs tracking-widest uppercase transition-colors duration-200 py-1 font-medium cursor-pointer ${
                    isActive ? 'text-[#FFFFFF] font-bold' : 'text-[#BDB7AF] hover:text-[#FFFFFF]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#800020]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons & Buttons */}
          <div className="flex items-center space-x-2.5 sm:space-x-3.5">
            
            {/* My Orders Button - Directly Accessible for Customers */}
            {user && !isAdmin && (
              <button
                onClick={onOpenOrders || onOpenUserModal}
                aria-label="Track Takeaway Orders"
                className="hidden sm:flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-[#800020]/40 bg-[#141012] hover:bg-[#20141A] text-xs text-[#E2DDD7] hover:text-white transition-all cursor-pointer shadow-sm"
                title="View your takeaway order status and tracking"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#E23D5B]" />
                <span className="font-semibold tracking-wide">My Orders</span>
              </button>
            )}

            {/* Cart Trigger - Hidden for Administrators and during Maintenance */}
            {!isAdmin && !MAINTENANCE_MODE && (
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="View Cart"
                className="relative p-2.5 transition-colors rounded-full border border-[#800020]/30 bg-[#121212] hover:bg-[#1a1a1a] text-[#FFFFFF] cursor-pointer shadow-sm"
              >
                <ShoppingBag className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center bg-[#800020] text-white shadow animate-pulse">
                    {itemCount}
                  </span>
                )}
              </button>
            )}

            {/* User Account / Google Sign-in */}
            <div className="relative">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2 text-xs p-1.5 px-2.5 rounded-lg border border-[#800020]/30 bg-[#121212] text-[#FFFFFF] hover:border-[#800020] transition-colors cursor-pointer"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Account'}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-4 h-4 text-[#A51C30]" />
                    )}
                    <span className="hidden md:inline max-w-[90px] truncate text-[#FFFFFF] font-medium">
                      {user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#A51C30]" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#121212] border border-[#800020]/35 shadow-2xl py-2 z-50">
                      <div className="px-4 py-2 border-b border-[#222222]">
                        <p className="text-[10px] uppercase tracking-wider text-[#9E9790] font-mono">
                          {isAdmin ? 'Signed in as Admin' : 'Signed in as'}
                        </p>
                        <p className="text-sm font-semibold text-[#FFFFFF] truncate">
                          {user.displayName || user.email || 'Signed-in Customer'}
                        </p>
                      </div>

                      {isAdmin ? (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            setCurrentView('admin');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-[#F5B8C3] hover:bg-[#1c1c1c] flex items-center space-x-2 font-medium cursor-pointer transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4 text-[#A51C30]" />
                          <span>Admin Dashboard</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            onOpenUserModal();
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-[#D4CDC5] hover:bg-[#1c1c1c] hover:text-[#FFFFFF] flex items-center space-x-2 cursor-pointer transition-colors"
                        >
                          <CalendarCheck className="w-4 h-4 text-[#A51C30]" />
                          <span>My Bookings & Orders</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          signOut();
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-red-400 hover:bg-[#1c1c1c] flex items-center space-x-2 border-t border-[#222222] cursor-pointer transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => signInWithGoogle()}
                  className="hidden sm:flex items-center space-x-1.5 text-xs px-3.5 py-2 rounded-lg border border-[#800020]/30 bg-[#121212] hover:bg-[#1a1a1a] text-[#FFFFFF] hover:border-[#800020] transition-all cursor-pointer font-medium"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#A51C30]" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

            {/* Action CTA: Admin Dashboard for Admin, Book a Table for Patrons */}
            {isAdmin ? (
              <button
                onClick={() => {
                  setCurrentView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg font-semibold text-xs tracking-wider uppercase font-sans cursor-pointer transition-all duration-200 bg-[#800020] hover:bg-[#9B1130] text-white flex items-center space-x-1.5 shadow-md border border-[#A51C30]/50"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[#F5B8C3]" />
                <span className="hidden sm:inline">Admin Dashboard</span>
                <span className="sm:hidden">Admin</span>
              </button>
            ) : MAINTENANCE_MODE ? (
              <button
                onClick={onOpenBooking}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg font-semibold text-xs tracking-wider uppercase font-sans cursor-pointer transition-all duration-200 bg-[#24181D] hover:bg-[#312027] text-[#F5C6D0] border border-amber-400/40 flex items-center space-x-1.5 shadow-sm"
                title="Online Table Booking is Coming Soon"
              >
                <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="hidden sm:inline">Booking • Coming Soon</span>
                <span className="sm:hidden">Soon</span>
              </button>
            ) : (
              <button
                onClick={onOpenBooking}
                className="nav-burgundy-btn px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg font-semibold text-xs sm:text-xs tracking-widest uppercase font-sans cursor-pointer transition-all duration-200"
              >
                Book a Table
              </button>
            )}

            {/* Mobile & Tablet Hamburger Toggle */}
            <button
              type="button"
              onClick={() => (mobileMenuOpen ? onCloseMobileMenu() : onOpenMobileMenu())}
              aria-label="Toggle navigation"
              className="lg:hidden p-2 text-[#FFFFFF] hover:text-[#A51C30] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-in Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/85 backdrop-blur-md"
          onClick={() => onCloseMobileMenu()}
        >
          <div
            className="fixed inset-y-0 right-0 max-w-xs w-full bg-[#161114] border-l border-[#800020]/30 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#292025]">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 shrink-0 flex items-center justify-center">
                    <img
                      src="/images/rashoi_official_logo.png?v=2"
                      alt="Rashoi Official Logo"
                      className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(165,28,48,0.35)]"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-serif text-lg font-bold tracking-widest text-[#FFFFFF]">
                      RASHOI
                    </span>
                    <span className="text-[9px] tracking-widest text-[#C22D47] uppercase font-medium">
                      THE INDIAN KITCHEN
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onCloseMobileMenu()}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#858078] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex flex-col space-y-2 py-6">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleNavClick(link.id)}
                    className={`w-full text-left text-lg font-serif transition-colors py-2.5 cursor-pointer rounded-lg ${
                      currentView === link.id
                        ? 'text-[#FFFFFF] font-semibold border-l-2 border-[#A51C30] pl-3 bg-[#1E1519]'
                        : 'text-[#D4CDC5] hover:text-[#FFFFFF] hover:bg-[#1B1317] pl-3'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobileMenu({ skipHistoryBack: true });
                      onOpenUserModal();
                    }}
                    className="w-full text-left text-sm text-[#F5B8C3] hover:text-white pl-3 py-3 mt-2 border-t border-[#292025] cursor-pointer"
                  >
                    My Bookings & Orders
                  </button>
                )}

                {/* If user is admin, allow discreet navigation to admin dashboard */}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobileMenu({ skipHistoryBack: true });
                      setCurrentView('admin');
                    }}
                    className="w-full text-left text-sm text-[#E23D5B] pl-3 py-2 font-semibold hover:text-[#FFFFFF] cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-[#222222]">
              {!user ? (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu({ skipHistoryBack: true });
                    signInWithGoogle();
                  }}
                  className="w-full py-3 px-4 text-center text-xs tracking-wider uppercase font-semibold text-[#FFFFFF] border border-[#800020]/40 rounded-lg bg-[#141414] hover:bg-[#1a1a1a] transition-colors cursor-pointer"
                >
                  Sign in with Google
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu({ skipHistoryBack: true });
                    signOut();
                  }}
                  className="w-full py-2.5 px-4 text-center text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              )}

              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu({ skipHistoryBack: true });
                    setCurrentView('admin');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3.5 bg-[#800020] hover:bg-[#9B1130] font-semibold text-xs tracking-widest uppercase rounded-lg shadow-lg text-white flex items-center justify-center space-x-2 border border-[#A51C30]/50 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-[#F5B8C3]" />
                  <span>Go to Admin Dashboard</span>
                </button>
              ) : MAINTENANCE_MODE ? (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu({ skipHistoryBack: true });
                    onOpenBooking();
                  }}
                  className="w-full py-3.5 bg-[#24181D] hover:bg-[#312027] border border-amber-400/40 font-semibold text-xs tracking-widest uppercase rounded-lg shadow-lg text-amber-200 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-amber-300" />
                  <span>Table Booking • Coming Soon</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu({ skipHistoryBack: true });
                    onOpenBooking();
                  }}
                  className="w-full py-3.5 nav-burgundy-btn font-semibold text-xs tracking-widest uppercase rounded-lg shadow-lg text-white cursor-pointer"
                >
                  Book a Table
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
