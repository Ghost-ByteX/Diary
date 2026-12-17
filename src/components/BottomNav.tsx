import { BookHeart, HeartHandshake, Home, Images } from 'lucide-react';
import { TabId } from '../types/diary';

interface BottomNavProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'photos', label: 'ছবি', icon: Images },
  { id: 'notes', label: 'নোট', icon: BookHeart },
  { id: 'ours', label: 'আমাদের', icon: HeartHandshake },
];

export function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  return (
    <nav
      aria-label="প্রধান নেভিগেশন"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#FFF9F6]/92 dark:bg-[#231418]/94 backdrop-blur-md border-t border-[#EED6D9] dark:border-[#4A2C32] shadow-[0_-4px_20px_rgba(92,48,54,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)] pb-safe"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-4 items-center h-16 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex flex-col items-center justify-center min-h-[48px] min-w-[48px] rounded-xl transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C47D7E] cursor-pointer"
            >
              <span
                className={`flex items-center justify-center w-12 h-8 rounded-full transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#F6D6DD] dark:bg-[#5B2D36] text-[#8F4349] dark:text-[#FAD7DC]'
                    : 'text-[#7A5B5F] dark:text-[#C5A2A7] group-hover:bg-[#FBECEF] dark:group-hover:bg-[#381E24]'
                }`}
              >
                <Icon
                  className="w-[21px] h-[21px]"
                  strokeWidth={isActive ? 2.3 : 1.8}
                />
              </span>
              <span
                className={`text-[11px] mt-0.5 leading-none whitespace-nowrap transition-colors ${
                  isActive
                    ? 'font-semibold text-[#8F4349] dark:text-[#FAD7DC]'
                    : 'font-medium text-[#7A5B5F] dark:text-[#C5A2A7]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
