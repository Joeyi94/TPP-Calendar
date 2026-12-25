import { Moon, Search, Sun, X } from 'lucide-react';

export type ActiveNavSection = 'courses' | 'schedule';
export type ThemeMode = 'dark' | 'light';

interface HeaderProps {
  activeSection: ActiveNavSection;
  onNavigate: (section: ActiveNavSection) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full tpp-nav-shell">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Row */}
        <div className="flex items-center justify-between gap-3 sm:gap-5 h-14 sm:h-[68px]">
          {/* Left: Official TPP Brand Logo + Title */}
          <a
            href="#courses"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('courses');
            }}
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] rounded-lg"
          >
            <span className="w-[74px] sm:w-[90px] h-6 sm:h-7 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/TPP_logo_PNG_a9220181.png"
                alt="TPP Academy"
                referrerPolicy="no-referrer"
                className="w-[126%] max-w-none h-auto select-none"
              />
            </span>
            <span className="text-[14.5px] sm:text-[17px] font-bold tracking-tight text-[var(--ink)] whitespace-nowrap">
              Khóa Học &amp; Lịch Khai Giảng
            </span>
          </a>

          {/* Center: Liquid Glass Pill Navigation (Desktop) */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:inline-flex items-center gap-1 p-1 rounded-full bg-[var(--pill-track-bg)] border border-[var(--line)] shrink-0"
          >
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              aria-current={activeSection === 'courses' ? 'page' : undefined}
              className={`px-4 py-1.5 rounded-full text-xs lg:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${
                activeSection === 'courses'
                  ? 'tpp-amber-cta'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Danh sách khóa học
            </button>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              aria-current={activeSection === 'schedule' ? 'page' : undefined}
              className={`px-4 py-1.5 rounded-full text-xs lg:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)] ${
                activeSection === 'schedule'
                  ? 'tpp-amber-cta'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Lịch khai giảng
            </button>
          </nav>

          {/* Right: Search Input + Theme Switcher */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden sm:flex items-center relative w-48 lg:w-60 shrink-0">
              <Search
                className="w-4 h-4 text-[var(--muted-soft)] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm khóa học..."
                aria-label="Tìm khóa học"
                className="w-full h-9 pl-9 pr-8 rounded-full bg-[var(--input-bg)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-[var(--muted-soft)] focus:outline-none focus:border-[var(--amber)] focus:ring-2 focus:ring-[var(--amber-soft-bg)] transition-all [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 p-0.5 rounded-full text-[var(--muted-soft)] hover:text-[var(--ink)] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Chuyển chế độ sáng' : 'Chuyển chế độ tối'
              }
              title={
                theme === 'dark' ? 'Chuyển chế độ sáng' : 'Chuyển chế độ tối'
              }
              className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--input-bg)] text-[var(--ink)] hover:border-[var(--amber-soft-border)] hover:text-[var(--amber)] inline-flex items-center justify-center transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--amber)]"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Compact Mobile Utility Bar (Nav Pills + Search) */}
        <div className="flex md:hidden items-center justify-between gap-2 pb-2.5">
          <nav
            aria-label="Điều hướng di động"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-[var(--pill-track-bg)] border border-[var(--line)] shrink-0"
          >
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              aria-current={activeSection === 'courses' ? 'page' : undefined}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeSection === 'courses'
                  ? 'tpp-amber-cta'
                  : 'text-[var(--muted)]'
              }`}
            >
              Khóa học
            </button>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              aria-current={activeSection === 'schedule' ? 'page' : undefined}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeSection === 'schedule'
                  ? 'tpp-amber-cta'
                  : 'text-[var(--muted)]'
              }`}
            >
              Lịch khai giảng
            </button>
          </nav>

          <div className="flex sm:hidden items-center relative flex-1 min-w-0 max-w-[180px]">
            <Search
              className="w-3.5 h-3.5 text-[var(--muted-soft)] absolute left-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm khóa học..."
              aria-label="Tìm khóa học trên di động"
              className="w-full h-8 pl-8 pr-6 rounded-full bg-[var(--input-bg)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--muted-soft)] focus:outline-none focus:border-[var(--amber)] [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa tìm kiếm"
                className="absolute right-2 text-[var(--muted-soft)] hover:text-[var(--ink)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
