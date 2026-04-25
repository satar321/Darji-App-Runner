import { Phone, MapPin, Navigation } from "lucide-react";
import { Button } from "./ui/button";
import { normalizePhone } from "@/lib/utils";

interface ContactButtonsProps {
  phone: string;
  whatsapp?: string | null;
  lat?: number | null;
  lng?: number | null;
  address?: string | null;
  className?: string;
}

export function ContactButtons({ phone, whatsapp, lat, lng, address, className = "" }: ContactButtonsProps) {
  const mapUrl = lat && lng 
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` 
    : address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : null;
    
  const dirUrl = lat && lng
    ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    : null;

  return (
    <div className={`grid grid-cols-2 gap-3 ${className}`}>
      <Button size="lg" className="w-full gap-2 text-base shadow-sm" asChild>
        <a href={`tel:${phone}`}>
          <Phone className="w-5 h-5" />
          اتصال الآن
        </a>
      </Button>
      
      {whatsapp ? (
        <Button size="lg" variant="outline" className="w-full gap-2 text-base border-green-500/30 text-green-700 bg-green-50 hover:bg-green-100 dark:bg-green-950/20 dark:text-green-400 dark:hover:bg-green-900/40 shadow-sm" asChild>
          <a href={`https://wa.me/${normalizePhone(whatsapp)}`} target="_blank" rel="noopener noreferrer">
            واتساب
          </a>
        </Button>
      ) : (
        <Button size="lg" variant="outline" disabled className="w-full gap-2 text-base">
          لا يوجد واتساب
        </Button>
      )}

      {mapUrl && (
        <Button size="lg" variant="secondary" className="w-full gap-2 mt-1 shadow-sm" asChild>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer">
            <MapPin className="w-5 h-5" />
            افتح بالخريطة
          </a>
        </Button>
      )}

      {dirUrl && (
        <Button size="lg" variant="outline" className="w-full gap-2 mt-1 shadow-sm" asChild>
          <a href={dirUrl} target="_blank" rel="noopener noreferrer">
            <Navigation className="w-5 h-5" />
            إرشادات الطريق
          </a>
        </Button>
      )}
    </div>
  );
}