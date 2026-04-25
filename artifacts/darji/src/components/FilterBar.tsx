import { useState, useEffect } from "react";
import { Search, Filter, X } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "./ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { VEHICLE_TYPES, SPECIALTIES } from "@/lib/constants";
import { useLocation } from "wouter";

interface FilterBarProps {
  initialSearch?: string;
  initialVehicleType?: string;
  initialSpecialty?: string;
  initialOnline?: boolean;
  onFilterChange: (filters: { search: string; vehicleType: string; specialty: string; online: boolean }) => void;
}

export function FilterBar({ 
  initialSearch = "", 
  initialVehicleType = "all", 
  initialSpecialty = "all", 
  initialOnline = false,
  onFilterChange 
}: FilterBarProps) {
  const [search, setSearch] = useState(initialSearch);
  const [vehicleType, setVehicleType] = useState(initialVehicleType);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [online, setOnline] = useState(initialOnline);
  
  const [tempVehicleType, setTempVehicleType] = useState(initialVehicleType);
  const [tempSpecialty, setTempSpecialty] = useState(initialSpecialty);
  const [tempOnline, setTempOnline] = useState(initialOnline);

  const activeFiltersCount = (vehicleType !== "all" ? 1 : 0) + (specialty !== "all" ? 1 : 0) + (online ? 1 : 0);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange({ search, vehicleType, specialty, online });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, vehicleType, specialty, online, onFilterChange]);

  const applyFilters = () => {
    setVehicleType(tempVehicleType);
    setSpecialty(tempSpecialty);
    setOnline(tempOnline);
    // onFilterChange will trigger from useEffect
  };

  const resetFilters = () => {
    setTempVehicleType("all");
    setTempSpecialty("all");
    setTempOnline(false);
    setVehicleType("all");
    setSpecialty("all");
    setOnline(false);
    setSearch("");
  };

  return (
    <div className="flex items-center gap-2 w-full">
      <div className="relative flex-1">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="ابحث عن أسطى أو ورشة..."
          className="pr-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button 
            onClick={() => setSearch("")}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="relative shrink-0">
            <Filter className="h-4 w-4" />
            {activeFiltersCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground w-5 h-5 rounded-full text-xs flex items-center justify-center font-medium">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle>تصفية النتائج</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-6">
            <div className="space-y-3">
              <Label>نوع المركبة</Label>
              <Select value={tempVehicleType} onValueChange={setTempVehicleType}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر نوع المركبة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  {VEHICLE_TYPES.map(vt => (
                    <SelectItem key={vt} value={vt}>{vt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>التخصص</Label>
              <Select value={tempSpecialty} onValueChange={setTempSpecialty}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر التخصص" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  {SPECIALTIES.map(sp => (
                    <SelectItem key={sp} value={sp}>{sp}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between border rounded-lg p-4 bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-base font-medium">متصل الآن</Label>
                <p className="text-sm text-muted-foreground">عرض الأسطوات المتاحين حالياً فقط</p>
              </div>
              <Switch checked={tempOnline} onCheckedChange={setTempOnline} />
            </div>
          </div>

          <SheetFooter className="mt-8 flex flex-row gap-3 sm:justify-end">
            <SheetClose asChild>
              <Button variant="outline" className="flex-1" onClick={resetFilters}>
                إعادة ضبط
              </Button>
            </SheetClose>
            <SheetClose asChild>
              <Button className="flex-1" onClick={applyFilters}>
                تطبيق
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}