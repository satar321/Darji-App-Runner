import { useState } from "react";
import { useLocation } from "wouter";
import { Search, Wrench, AlertTriangle, ChevronLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MechanicCard } from "@/components/MechanicCard";
import { InstallPwaButton } from "@/components/InstallPwaButton";
import { useListMechanics } from "@workspace/api-client-react";
import { VEHICLE_TYPES } from "@/lib/constants";

export default function Home() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  const { data: onlineMechanics, isLoading } = useListMechanics({ online: true });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/mechanics?search=${encodeURIComponent(search)}`);
    } else {
      setLocation("/mechanics");
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Hero Section */}
      <section className="relative bg-primary/5 rounded-3xl p-6 md:p-12 overflow-hidden border border-primary/10">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 text-primary/10">
          <Wrench className="w-64 h-64 rotate-45" />
        </div>
        
        <div className="relative z-10 max-w-2xl">
          <Badge className="bg-primary/20 text-primary hover:bg-primary/30 mb-4 text-sm px-3 py-1">
            دليلك الموثوق في ميسان
          </Badge>
          <h1 className="text-3xl md:text-5xl font-black text-foreground mb-4 leading-tight">
            لا تحتار.. أسطوات ديرتك <span className="text-primary">بين يديك</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-lg">
            دارجي يجمع لك أفضل الأسطوات الورش في مكان واحد. تصفح، اختار، وتواصل مباشرة.
          </p>

          <form onSubmit={handleSearch} className="flex gap-2 w-full max-w-md bg-background p-2 rounded-2xl shadow-sm border">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن أسطى، ورشة، أو تخصص..."
                className="pl-4 pr-10 border-0 focus-visible:ring-0 text-base h-12 bg-transparent"
              />
            </div>
            <Button type="submit" size="lg" className="rounded-xl h-12 px-6">
              بحث
            </Button>
          </form>

          <div className="mt-4">
            <InstallPwaButton />
          </div>
        </div>
      </section>

      {/* Quick Filters */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            حسب نوع المركبة
          </h2>
          <Button variant="ghost" size="sm" onClick={() => setLocation('/mechanics')} className="gap-1 text-primary">
            عرض الكل
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 gap-3 hide-scrollbar">
          {VEHICLE_TYPES.map(type => (
            <Button 
              key={type}
              variant="outline" 
              className="rounded-full shrink-0 border-border/50 bg-background hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all"
              onClick={() => setLocation(`/mechanics?vehicleType=${encodeURIComponent(type)}`)}
            >
              {type}
            </Button>
          ))}
        </div>
      </section>

      {/* Report CTA */}
      <section>
        <Card className="bg-gradient-to-l from-amber-500 to-orange-400 border-none text-white overflow-hidden relative">
          <div className="absolute left-0 top-0 -ml-8 -mt-8 opacity-20">
            <AlertTriangle className="w-48 h-48" />
          </div>
          <CardContent className="p-6 md:p-8 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">عندك عطل ومحتاج مساعدة؟</h2>
              <p className="text-white/80 max-w-md">
                بلّغ عن عطل مركبتك وخلينا نوصلك بأقرب أسطى متوفر يقدر يساعدك على الطريق أو في مكانك.
              </p>
            </div>
            <Button 
              size="lg" 
              variant="secondary" 
              className="shrink-0 rounded-xl bg-white text-orange-600 hover:bg-white/90 shadow-sm"
              onClick={() => setLocation('/report')}
            >
              <AlertTriangle className="w-5 h-5 ml-2" />
              بلّغ الحين
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Online Mechanics */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
            أسطوات متصلين الآن
          </h2>
          <Button variant="ghost" size="sm" onClick={() => setLocation('/mechanics?online=true')} className="gap-1 text-primary">
            عرض الكل
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : onlineMechanics?.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {onlineMechanics.slice(0, 6).map(mechanic => (
              <MechanicCard key={mechanic.id} mechanic={mechanic} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed">
            <Wrench className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="font-medium text-lg mb-1">لا يوجد أسطوات متصلين حالياً</h3>
            <p className="text-muted-foreground text-sm">يمكنك تصفح الدليل الشامل للبحث عن أسطى وتحديد موعد</p>
          </div>
        )}
      </section>
    </div>
  );
}