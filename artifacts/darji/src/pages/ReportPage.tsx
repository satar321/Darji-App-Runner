import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateReport } from "@workspace/api-client-react";
import { PhotoUploadField } from "@/components/PhotoUploadField";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { VEHICLE_TYPES } from "@/lib/constants";
import { MapPin, Navigation, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const reportSchema = z.object({
  reporterName: z.string().min(2, "الاسم مطلوب"),
  reporterPhone: z.string().min(10, "رقم الهاتف غير صحيح"),
  vehicleType: z.string().min(1, "نوع المركبة مطلوب"),
  description: z.string().min(10, "الرجاء وصف العطل بالتفصيل"),
  photoUrl: z.string().optional().nullable(),
  addressText: z.string().optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});

type ReportFormValues = z.infer<typeof reportSchema>;

export default function ReportPage() {
  const [, setLocation] = useLocation();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const createReport = useCreateReport();

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      reporterName: "",
      reporterPhone: "",
      vehicleType: "",
      description: "",
      photoUrl: null,
      addressText: "",
      latitude: null,
      longitude: null,
    },
  });

  const onSubmit = (data: ReportFormValues) => {
    createReport.mutate({ data }, {
      onSuccess: () => {
        setIsSuccess(true);
        window.scrollTo(0, 0);
      },
      onError: () => {
        toast.error("حدث خطأ أثناء إرسال البلاغ. الرجاء المحاولة مرة أخرى.");
      }
    });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("متصفحك لا يدعم تحديد الموقع");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue("latitude", position.coords.latitude);
        form.setValue("longitude", position.coords.longitude);
        form.setValue("addressText", `موقع محدد عبر GPS (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
        setIsLocating(false);
        toast.success("تم تحديد الموقع بنجاح");
      },
      () => {
        setIsLocating(false);
        toast.error("تعذر تحديد موقعك. الرجاء التأكد من تفعيل خدمات الموقع.");
      }
    );
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold mb-4">تم إرسال بلاغك!</h2>
        <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
          وصلنا بلاغك بنجاح. سيقوم أقرب أسطى متوفر بالتواصل معك على الرقم الذي زودتنا به في أقرب وقت.
        </p>
        <Button size="lg" className="w-full" onClick={() => setLocation("/")}>
          العودة للرئيسية
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-6 mb-8 flex items-start gap-4 text-amber-900 dark:text-amber-400">
        <AlertTriangle className="w-8 h-8 shrink-0 mt-1" />
        <div>
          <h2 className="text-xl font-bold mb-2">عندك عطل على الطريق؟</h2>
          <p className="leading-relaxed opacity-90">
            سجل بياناتك وموقعك، ورح نوصلك بأقرب أسطى يقدر يحل مشكلتك. الخدمة مجانية وهدفنا نساعدك تكمل طريقك بأمان.
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-card p-6 md:p-8 rounded-3xl border shadow-sm">
          <div className="grid md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="reporterName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">الاسم الكريم</FormLabel>
                  <FormControl>
                    <Input placeholder="مثال: أحمد محمد" className="h-12" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reporterPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">رقم الهاتف للتواصل</FormLabel>
                  <FormControl>
                    <Input placeholder="07XXXXXXXXX" className="h-12" dir="ltr" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="vehicleType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">نوع المركبة</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="اختر نوع مركبتك" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {VEHICLE_TYPES.map(vt => (
                      <SelectItem key={vt} value={vt}>{vt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">وصف المشكلة</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="شنو المشكلة؟ وضح لنا العطل أو الصوت اللي تسمعه..." 
                    className="min-h-[120px] resize-none" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="photoUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base">صورة للعطل (اختياري)</FormLabel>
                <div className="mt-2">
                  <PhotoUploadField 
                    value={field.value} 
                    onChange={field.onChange} 
                  />
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-4 pt-2 border-t">
            <div className="flex items-center justify-between">
              <span className="text-base font-medium">موقعك الحالي</span>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={handleGetLocation}
                disabled={isLocating}
                className="gap-2"
              >
                <Navigation className="w-4 h-4" />
                استخدم موقعي GPS
              </Button>
            </div>
            
            <FormField
              control={form.control}
              name="addressText"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="relative">
                      <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                      <Input 
                        placeholder="أو اكتب عنوانك هنا (مثال: حي الحسين، قرب تقاطع...)" 
                        className="pl-4 pr-10 h-12" 
                        {...field} 
                        value={field.value || ''}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button 
            type="submit" 
            size="lg" 
            className="w-full h-14 text-lg font-bold mt-4"
            disabled={createReport.isPending}
          >
            {createReport.isPending ? "جاري الإرسال..." : "إرسال البلاغ للأسطوات"}
          </Button>
        </form>
      </Form>
    </div>
  );
}