import { Link } from "wouter";
import { MapPin, Phone, Star, Wrench } from "lucide-react";
import { Card, CardContent, CardFooter } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import type { Mechanic } from "@workspace/api-client-react";
import { normalizePhone } from "@/lib/utils";

export function MechanicCard({ mechanic }: { mechanic: Mechanic }) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full border-border/50">
      <Link href={`/mechanics/${mechanic.id}`} className="flex-1 flex flex-col cursor-pointer">
        <div className="relative h-48 bg-muted overflow-hidden shrink-0">
          {mechanic.photoUrl ? (
            <img 
              src={`/api/storage${mechanic.photoUrl}`} 
              alt={mechanic.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Wrench className="w-12 h-12 opacity-20" />
            </div>
          )}
          <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-sm border border-white/20">
            <span className={`w-2 h-2 rounded-full ${mechanic.isOnline ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground'}`} />
            {mechanic.isOnline ? 'متصل' : 'غير متصل'}
          </div>
          {mechanic.rating ? (
            <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-sm border border-white/20">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-500" />
              <span>{mechanic.rating.toFixed(1)}</span>
            </div>
          ) : null}
        </div>
        
        <CardContent className="p-4 flex-1 flex flex-col gap-3">
          <div>
            <h3 className="font-bold text-lg leading-tight line-clamp-1">{mechanic.name}</h3>
            <div className="flex items-start gap-1 text-sm text-muted-foreground mt-1">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
              <span className="line-clamp-2">{mechanic.addressText}</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
            {mechanic.specialties.slice(0, 3).map(spec => (
              <Badge key={spec} variant="secondary" className="bg-secondary/10 text-secondary-foreground hover:bg-secondary/20 font-medium">
                {spec}
              </Badge>
            ))}
            {mechanic.specialties.length > 3 && (
              <Badge variant="outline" className="text-muted-foreground bg-muted/50 border-none">
                +{mechanic.specialties.length - 3}
              </Badge>
            )}
          </div>
        </CardContent>
      </Link>
      
      <CardFooter className="p-4 pt-0 mt-auto border-t border-border/30 bg-muted/5">
        <div className="flex items-center gap-2 w-full pt-3">
          <Button variant="default" className="flex-1 gap-2" asChild>
            <a href={`tel:${mechanic.phone}`}>
              <Phone className="w-4 h-4" />
              اتصال
            </a>
          </Button>
          {mechanic.whatsapp && (
            <Button variant="outline" className="flex-1 gap-2 border-green-500/30 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30" asChild>
              <a href={`https://wa.me/${normalizePhone(mechanic.whatsapp)}`} target="_blank" rel="noopener noreferrer">
                واتساب
              </a>
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}