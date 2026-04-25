import { useParams, Link } from "wouter";
import {
  useGetMechanic,
  getGetMechanicQueryKey,
} from "@workspace/api-client-react";
import { MapPin, Star, Wrench, Clock, AlertCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContactButtons } from "@/components/ContactButtons";
import { MapEmbed } from "@/components/MapEmbed";

export default function MechanicDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: mechanic, isLoading, error } = useGetMechanic(id, {
    query: { enabled: !!id, queryKey: getGetMechanicQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full pb-8">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !mechanic) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-16 h-16 text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2">تعذر العثور على الأسطى</h2>
        <p className="text-muted-foreground mb-6">قد يكون تم حذفه أو أن الرابط غير صحيح.</p>
        <Button asChild>
          <Link href="/mechanics">العودة للدليل</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto w-full pb-8">
      {/* Header / Photo */}
      <div className="relative rounded-3xl overflow-hidden bg-muted h-64 md:h-80 border shadow-sm">
        {mechanic.photoUrl ? (
          <img 
            src={`/api/storage${mechanic.photoUrl}`} 
            alt={mechanic.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground bg-primary/5">
            <Wrench className="w-20 h-20 opacity-20 mb-4" />
            <p className="opacity-50 font-medium">لا توجد صورة</p>
          </div>
        )}
        
        <div className="absolute top-4 right-4 flex gap-2">
          <Button size="icon" variant="secondary" className="rounded-full shadow-md bg-background/80 backdrop-blur-md hover:bg-background" asChild>
            <Link href="/mechanics">
              <ChevronRight className="w-5 h-5" />
            </Link>
          </Button>
        </div>

        <div className="absolute top-4 left-4 flex flex-col gap-2 items-end">
          <div className="bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 shadow-sm border border-white/20">
            <span className={`w-2.5 h-2.5 rounded-full ${mechanic.isOnline ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground'}`} />
            {mechanic.isOnline ? 'متصل الآن' : 'غير متصل'}
          </div>
          {mechanic.rating ? (
            <div className="bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 shadow-sm border border-white/20">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-500" />
              <span>{mechanic.rating.toFixed(1)}</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Info Section */}
      <div className="space-y-6 px-2">
        <div>
          <h1 className="text-3xl md:text-4xl font-black mb-3">{mechanic.name}</h1>
          <div className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-primary" />
            <span className="text-lg leading-relaxed">{mechanic.addressText}</span>
          </div>
          {mechanic.workingHours && (
            <div className="flex items-start gap-2 text-muted-foreground mt-2">
              <Clock className="w-5 h-5 mt-0.5 shrink-0 text-primary" />
              <span className="text-lg">{mechanic.workingHours}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <ContactButtons 
          phone={mechanic.phone}
          whatsapp={mechanic.whatsapp}
          lat={mechanic.latitude}
          lng={mechanic.longitude}
          address={mechanic.addressText}
        />

        {/* Specialties & Vehicles */}
        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-primary" />
              التخصصات
            </h3>
            <div className="flex flex-wrap gap-2">
              {mechanic.specialties.map(spec => (
                <Badge key={spec} variant="secondary" className="text-sm px-3 py-1 bg-secondary/15 text-secondary-foreground hover:bg-secondary/25">
                  {spec}
                </Badge>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-primary" />
              أنواع المركبات
            </h3>
            <div className="flex flex-wrap gap-2">
              {mechanic.vehicleTypes.map(type => (
                <Badge key={type} variant="outline" className="text-sm px-3 py-1 border-primary/20 text-foreground">
                  {type}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Notes */}
        {mechanic.notes && (
          <div className="pt-4 border-t">
            <h3 className="font-bold text-lg mb-2">ملاحظات إضافية</h3>
            <p className="text-muted-foreground leading-relaxed bg-muted/30 p-4 rounded-xl border border-dashed">
              {mechanic.notes}
            </p>
          </div>
        )}

        {/* Map */}
        {mechanic.latitude && mechanic.longitude && (
          <div className="pt-4 border-t">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              الموقع على الخريطة
            </h3>
            <MapEmbed 
              lat={mechanic.latitude} 
              lng={mechanic.longitude} 
              className="h-64 md:h-80 shadow-inner" 
            />
          </div>
        )}
      </div>
    </div>
  );
}