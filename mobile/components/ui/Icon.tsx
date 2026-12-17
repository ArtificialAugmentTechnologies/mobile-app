// Deep imports keep the other icons in the set out of the app bundle.
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Backpack from 'lucide-react-native/icons/backpack';
import BadgeCheck from 'lucide-react-native/icons/badge-check';
import Banknote from 'lucide-react-native/icons/banknote';
import Bike from 'lucide-react-native/icons/bike';
import Bookmark from 'lucide-react-native/icons/bookmark';
import BookmarkCheck from 'lucide-react-native/icons/bookmark-check';
import BriefcaseBusiness from 'lucide-react-native/icons/briefcase-business';
import Bus from 'lucide-react-native/icons/bus';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Camera from 'lucide-react-native/icons/camera';
import Candy from 'lucide-react-native/icons/candy';
import Check from 'lucide-react-native/icons/check';
import ChefHat from 'lucide-react-native/icons/chef-hat';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleX from 'lucide-react-native/icons/circle-x';
import Clock from 'lucide-react-native/icons/clock';
import HandPlatter from 'lucide-react-native/icons/hand-platter';
import Heart from 'lucide-react-native/icons/heart';
import Hourglass from 'lucide-react-native/icons/hourglass';
import House from 'lucide-react-native/icons/house';
import IdCard from 'lucide-react-native/icons/id-card';
import Image from 'lucide-react-native/icons/image';
import IndianRupee from 'lucide-react-native/icons/indian-rupee';
import Info from 'lucide-react-native/icons/info';
import Languages from 'lucide-react-native/icons/languages';
import LogIn from 'lucide-react-native/icons/log-in';
import LogOut from 'lucide-react-native/icons/log-out';
import MailOpen from 'lucide-react-native/icons/mail-open';
import MapPin from 'lucide-react-native/icons/map-pin';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Minus from 'lucide-react-native/icons/minus';
import Moon from 'lucide-react-native/icons/moon';
import Navigation from 'lucide-react-native/icons/navigation';
import Package from 'lucide-react-native/icons/package';
import Palette from 'lucide-react-native/icons/palette';
import PartyPopper from 'lucide-react-native/icons/party-popper';
import Plus from 'lucide-react-native/icons/plus';
import Receipt from 'lucide-react-native/icons/receipt';
import Repeat from 'lucide-react-native/icons/repeat';
import Search from 'lucide-react-native/icons/search';
import SearchX from 'lucide-react-native/icons/search-x';
import Share2 from 'lucide-react-native/icons/share-2';
import Shirt from 'lucide-react-native/icons/shirt';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Sparkles from 'lucide-react-native/icons/sparkles';
import SprayCan from 'lucide-react-native/icons/spray-can';
import Star from 'lucide-react-native/icons/star';
import Store from 'lucide-react-native/icons/store';
import Sunrise from 'lucide-react-native/icons/sunrise';
import Sunset from 'lucide-react-native/icons/sunset';
import Timer from 'lucide-react-native/icons/timer';
import Truck from 'lucide-react-native/icons/truck';
import UserRound from 'lucide-react-native/icons/user-round';
import UsersRound from 'lucide-react-native/icons/users-round';
import Utensils from 'lucide-react-native/icons/utensils';
import Wallet from 'lucide-react-native/icons/wallet';
import Wrench from 'lucide-react-native/icons/wrench';
import X from 'lucide-react-native/icons/x';
import Zap from 'lucide-react-native/icons/zap';
import { Platform } from 'react-native';
import type { ColorToken } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';

const icons = {
  alert: CircleAlert,
  back: ArrowLeft,
  bag: Backpack,
  bike: Bike,
  billing: Receipt,
  bookmark: Bookmark,
  bookmarked: BookmarkCheck,
  calendar: CalendarDays,
  camera: Camera,
  catering: Utensils,
  chat: MessageCircle,
  check: Check,
  checkIn: LogIn,
  chevronDown: ChevronDown,
  chevronRight: ChevronRight,
  cleaning: SprayCan,
  clock: Clock,
  close: X,
  cooking: ChefHat,
  delivery: Truck,
  directions: Navigation,
  dress: Shirt,
  evening: Sunset,
  festival: PartyPopper,
  filters: SlidersHorizontal,
  heart: Heart,
  home: House,
  hourglass: Hourglass,
  idCard: IdCard,
  image: Image,
  info: Info,
  invite: MailOpen,
  job: BriefcaseBusiness,
  languages: Languages,
  logout: LogOut,
  minus: Minus,
  morning: Sunrise,
  night: Moon,
  noResults: SearchX,
  packing: Package,
  palette: Palette,
  pay: Banknote,
  people: UsersRound,
  person: UserRound,
  phone: Smartphone,
  pin: MapPin,
  plus: Plus,
  rejected: CircleX,
  rupee: IndianRupee,
  search: Search,
  serving: HandPlatter,
  share: Share2,
  shop: Store,
  sparkles: Sparkles,
  star: Star,
  success: CircleCheck,
  swap: Repeat,
  sweets: Candy,
  timer: Timer,
  travel: Bus,
  verified: BadgeCheck,
  wallet: Wallet,
  wrench: Wrench,
  zap: Zap,
};
export type IconName = keyof typeof icons;

/** Icon keys on verticals come from data, so an unknown one must not crash. */
export const toIconName = (key: string): IconName =>
  Object.hasOwn(icons, key) ? (key as IconName) : 'job';

// `aria-hidden` covers the web, where this Android-only prop would reach the DOM and log an error.
const hiddenOnAndroid =
  Platform.OS === 'android' ? ({ importantForAccessibility: 'no-hide-descendants' } as const) : {};

interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorToken;
  /** A raw colour, for icons on gradients or vertical accents. */
  tint?: string;
  filled?: boolean;
}

/** Decorative by design: label the control or text next to it, not the icon. */
export function Icon({ name, size = 20, color = 'textPrimary', tint, filled }: IconProps) {
  const { colors } = useTheme();
  const Glyph = icons[name];
  const stroke = tint ?? colors[color];
  return (
    <Glyph
      size={size}
      color={stroke}
      strokeWidth={2}
      fill={filled ? stroke : 'none'}
      aria-hidden
      {...hiddenOnAndroid}
    />
  );
}
