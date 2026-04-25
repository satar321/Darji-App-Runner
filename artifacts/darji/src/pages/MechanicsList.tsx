import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useListMechanics } from "@workspace/api-client-react";
import { FilterBar } from "@/components/FilterBar";
import { MechanicCard } from "@/components/MechanicCard";
import { Wrench } from "lucide-react";

export default function MechanicsList() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    vehicleType: searchParams.get("vehicleType") || "all",
    specialty: searchParams.get("specialty") || "all",
    online: searchParams.get("online") === "true"
  });

  const queryParams = useMemo(() => {
    const params: any = {};
    if (filters.search) params.search = filters.search;
    if (filters.vehicleType !== "all") params.vehicleType = filters.vehicleType;
    if (filters.specialty !== "all") params.specialty = filters.specialty;
    if (filters.online) params.online = true;
    return params;
  }, [filters]);

  const { data: mechanics, isLoading } = useListMechanics(queryParams);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">دليل الأسطوات والورش</h1>
        <p className="text-muted-foreground">تصفح أفضل الأسطوات في ميسان وتواصل معهم مباشرة.</p>
      </div>

      <div className="bg-background sticky top-16 z-40 py-2 -mx-4 px-4 md:mx-0 md:px-0">
        <FilterBar 
          initialSearch={filters.search}
          initialVehicleType={filters.vehicleType}
          initialSpecialty={filters.specialty}
          initialOnline={filters.online}
          onFilterChange={setFilters} 
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : mechanics?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {mechanics.map(mechanic => (
            <MechanicCard key={mechanic.id} mechanic={mechanic} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed flex flex-col items-center justify-center">
          <div className="bg-muted p-4 rounded-full mb-4">
            <Wrench className="w-10 h-10 text-muted-foreground/50" />
          </div>
          <h3 className="font-bold text-xl mb-2">لا توجد نتائج</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            لم نعثر على أي أسطى يطابق معايير البحث الخاصة بك. جرب تغيير فلاتر البحث أو الكلمات المفتاحية.
          </p>
        </div>
      )}
    </div>
  );
}