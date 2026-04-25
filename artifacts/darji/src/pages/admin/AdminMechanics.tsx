import { useState } from "react";
import { useListMechanics, useCreateMechanic, useUpdateMechanic, useDeleteMechanic, useSetMechanicStatus, getListMechanicsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { PhotoUploadField } from "@/components/PhotoUploadField";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Edit, Trash2, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { VEHICLE_TYPES, SPECIALTIES } from "@/lib/constants";

const mechanicSchema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  phone: z.string().min(10, "رقم الهاتف غير صحيح"),
  whatsapp: z.string().nullable().optional(),
  addressText: z.string().min(5, "العنوان مطلوب"),
  vehicleTypes: z.array(z.string()).min(1, "اختر نوعاً واحداً على الأقل"),
  specialties: z.array(z.string()).min(1, "اختر تخصصاً واحداً على الأقل"),
  workingHours: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  photoUrl: z.string().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  isOnline: z.boolean().default(false),
});

type MechanicFormValues = z.infer<typeof mechanicSchema>;

export default function AdminMechanics() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data: mechanics, isLoading } = useListMechanics({ search });
  const createMechanic = useCreateMechanic();
  const updateMechanic = useUpdateMechanic();
  const deleteMechanic = useDeleteMechanic();
  const setMechanicStatus = useSetMechanicStatus();

  const form = useForm<MechanicFormValues>({
    resolver: zodResolver(mechanicSchema),
    defaultValues: {
      name: "",
      phone: "",
      whatsapp: "",
      addressText: "",
      vehicleTypes: [],
      specialties: [],
      workingHours: "",
      notes: "",
      photoUrl: null,
      latitude: null,
      longitude: null,
      isOnline: false,
    },
  });

  const openCreateDialog = () => {
    setEditingId(null);
    form.reset({
      name: "",
      phone: "",
      whatsapp: "",
      addressText: "",
      vehicleTypes: [],
      specialties: [],
      workingHours: "",
      notes: "",
      photoUrl: null,
      latitude: null,
      longitude: null,
      isOnline: false,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (mechanic: any) => {
    setEditingId(mechanic.id);
    form.reset({
      name: mechanic.name,
      phone: mechanic.phone,
      whatsapp: mechanic.whatsapp || "",
      addressText: mechanic.addressText,
      vehicleTypes: mechanic.vehicleTypes,
      specialties: mechanic.specialties,
      workingHours: mechanic.workingHours || "",
      notes: mechanic.notes || "",
      photoUrl: mechanic.photoUrl || null,
      latitude: mechanic.latitude || null,
      longitude: mechanic.longitude || null,
      isOnline: mechanic.isOnline,
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: MechanicFormValues) => {
    if (editingId) {
      updateMechanic.mutate(
        { id: editingId, data },
        {
          onSuccess: () => {
            toast.success("تم التحديث بنجاح");
            queryClient.invalidateQueries({ queryKey: getListMechanicsQueryKey() });
            setIsDialogOpen(false);
          },
          onError: () => toast.error("حدث خطأ أثناء التحديث"),
        }
      );
    } else {
      createMechanic.mutate(
        { data },
        {
          onSuccess: () => {
            toast.success("تمت الإضافة بنجاح");
            queryClient.invalidateQueries({ queryKey: getListMechanicsQueryKey() });
            setIsDialogOpen(false);
          },
          onError: () => toast.error("حدث خطأ أثناء الإضافة"),
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("هل أنت متأكد من حذف هذا الأسطى؟")) {
      deleteMechanic.mutate(
        { id },
        {
          onSuccess: () => {
            toast.success("تم الحذف بنجاح");
            queryClient.invalidateQueries({ queryKey: getListMechanicsQueryKey() });
          },
          onError: () => toast.error("حدث خطأ أثناء الحذف"),
        }
      );
    }
  };

  const toggleStatus = (id: number, isOnline: boolean) => {
    setMechanicStatus.mutate(
      { id, data: { isOnline } },
      {
        onSuccess: () => {
          toast.success(isOnline ? "متصل الآن" : "غير متصل");
          queryClient.invalidateQueries({ queryKey: getListMechanicsQueryKey() });
        },
        onError: () => toast.error("حدث خطأ أثناء تغيير الحالة"),
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-2xl font-bold">إدارة الأسطوات</h2>
        <Button onClick={openCreateDialog} className="gap-2">
          <Plus className="w-4 h-4" />
          إضافة أسطى جديد
        </Button>
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="ابحث بالاسم أو الرقم..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الاسم</TableHead>
              <TableHead>التخصصات</TableHead>
              <TableHead>رقم الهاتف</TableHead>
              <TableHead>متصل</TableHead>
              <TableHead className="text-left">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : mechanics?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  لا يوجد أسطوات مسجلين
                </TableCell>
              </TableRow>
            ) : (
              mechanics?.map((mechanic) => (
                <TableRow key={mechanic.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {mechanic.photoUrl ? (
                        <img src={`/api/storage${mechanic.photoUrl}`} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs">
                          {mechanic.name.charAt(0)}
                        </div>
                      )}
                      {mechanic.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {mechanic.specialties.slice(0, 2).map((s) => (
                        <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                      ))}
                      {mechanic.specialties.length > 2 && (
                        <Badge variant="outline" className="text-xs">+{mechanic.specialties.length - 2}</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell dir="ltr" className="text-right">{mechanic.phone}</TableCell>
                  <TableCell>
                    <Switch 
                      checked={mechanic.isOnline} 
                      onCheckedChange={(checked) => toggleStatus(mechanic.id, checked)}
                    />
                  </TableCell>
                  <TableCell className="text-left">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(mechanic)}>
                        <Edit className="w-4 h-4 text-blue-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(mechanic.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "تعديل بيانات الأسطى" : "إضافة أسطى جديد"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الهاتف</FormLabel>
                      <FormControl><Input dir="ltr" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="whatsapp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الواتساب (اختياري)</FormLabel>
                      <FormControl><Input dir="ltr" {...field} value={field.value || ''} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="addressText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>العنوان النصي</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="vehicleTypes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>أنواع المركبات المقبولة</FormLabel>
                      <div className="grid grid-cols-2 gap-2 border p-4 rounded-xl bg-muted/20">
                        {VEHICLE_TYPES.map((type) => (
                          <div key={type} className="flex items-center space-x-2 space-x-reverse">
                            <Checkbox 
                              id={`v-${type}`}
                              checked={field.value.includes(type)}
                              onCheckedChange={(checked) => {
                                const current = new Set(field.value);
                                if (checked) current.add(type);
                                else current.delete(type);
                                field.onChange(Array.from(current));
                              }}
                            />
                            <label htmlFor={`v-${type}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                              {type}
                            </label>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="specialties"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>التخصصات</FormLabel>
                      <div className="grid grid-cols-2 gap-2 border p-4 rounded-xl bg-muted/20">
                        {SPECIALTIES.map((spec) => (
                          <div key={spec} className="flex items-center space-x-2 space-x-reverse">
                            <Checkbox 
                              id={`s-${spec}`}
                              checked={field.value.includes(spec)}
                              onCheckedChange={(checked) => {
                                const current = new Set(field.value);
                                if (checked) current.add(spec);
                                else current.delete(spec);
                                field.onChange(Array.from(current));
                              }}
                            />
                            <label htmlFor={`s-${spec}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                              {spec}
                            </label>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="photoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الصورة الشخصية للأسطى</FormLabel>
                    <div className="mt-2">
                      <PhotoUploadField value={field.value} onChange={field.onChange} />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="workingHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ساعات العمل (اختياري)</FormLabel>
                      <FormControl><Input placeholder="مثال: من 8 صباحاً إلى 6 مساءً" {...field} value={field.value || ''} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isOnline"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm bg-muted/20 mt-8">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">متصل الآن؟</FormLabel>
                        <p className="text-sm text-muted-foreground">سيظهر للعملاء كمتوفر ومستعد للعمل.</p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button type="submit" disabled={createMechanic.isPending || updateMechanic.isPending}>
                  {(createMechanic.isPending || updateMechanic.isPending) && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
                  {editingId ? "حفظ التعديلات" : "إضافة الأسطى"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}