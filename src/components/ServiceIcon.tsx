import {
  Globe,
  LayoutTemplate,
  ShoppingCart,
  Code2,
  Smartphone,
  Megaphone,
  Search,
  MapPin,
  Wrench,
  HardDriveDownload,
  GraduationCap,
  Hotel,
  Sprout,
  Workflow,
  ServerCog,
} from 'lucide-react';

export function ServiceIcon({
  slug,
  className = 'w-5 h-5',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'website-design-development':
      return <Globe className={className} />;
    case 'wordpress-websites':
    case 'wordpress-website':
      return <LayoutTemplate className={className} />;
    case 'ecommerce-websites':
    case 'ecommerce-website':
      return <ShoppingCart className={className} />;
    case 'custom-websites':
    case 'custom-website':
      return <Code2 className={className} />;
    case 'android-app-development':
      return <Smartphone className={className} />;
    case 'digital-marketing':
      return <Megaphone className={className} />;
    case 'seo-services':
    case 'seo':
      return <Search className={className} />;
    case 'google-business-profile':
    case 'google-business-profile-setup':
      return <MapPin className={className} />;
    case 'computer-laptop-repair':
      return <Wrench className={className} />;
    case 'data-recovery':
      return <HardDriveDownload className={className} />;
    case 'school-management-software':
      return <GraduationCap className={className} />;
    case 'hotel-resort-websites':
      return <Hotel className={className} />;
    case 'agriculture-business-websites':
      return <Sprout className={className} />;
    case 'business-automation':
      return <Workflow className={className} />;
    case 'it-solutions':
    default:
      return <ServerCog className={className} />;
  }
}
