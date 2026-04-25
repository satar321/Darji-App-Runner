import { useState } from "react";
import { useListReports, useUpdateReport, useDeleteReport, useListMechanics, getListReportsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Trash2, MapPin, Eye, Phone, Car } from "lucide-react";
import { toast } from "sonner";
import { REPORT_STATUS_LABELS } from "@/lib/constants";
import { formatTimeAgoArabic } from "@/lib/utils";

export default function AdminReports() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: reports, isLoading } = useListReports(
    statusFilter !== "all" ? { status: statusFilter } : {}
  );
  
  const { data: mechanics } = useListMechanics();
  
  const updateReport = useUpdateReport();
  const deleteReport = useDeleteReport();

  const handleStatusChange = (id: number, newStatus: any) => {
    updateReport.mutate(
      { id, data: { status: newStatus } },
      {
        onSuccess: () => {
          toast.success("تم تحديث حالة البلاغ");
          queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() });
        },
        onError: () => toast.error("حدث خطأ أثناء التحديث"),
      }
    );
  };

  const handleAssignMechanic = (id: number, mechanicId: string) => {
    updateReport.mutate(
      { id, data: { mechanicId: mechanicId === "none" ? null : parseInt(mechanicId, 10) } },
      {
        onSuccess: () => {
          toast.success("تم تعيين الأسطى بنجاح");
          queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() });
        },
        onError: () => toast.error("حدث خطأ أثناء التعيين"),
      }
    );
  };

  const handleDelete = (id: number) => {
    if (window.confirm("هل أنت متأكد من حذف هذا البلاغ نهائياً؟")) {
      deleteReport.mutate(
        { id },
        {
          onSuccess: () => {
            toast.success("تم الحذف بنجاح");
            queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() });
          },
          onError: () => toast.error("حدث خطأ أثناء الحذف"),
        }
      );
    }
  };

  const viewDetails = (report: any) => {
    setSelectedReport(report);
    setIsDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="destructive" className="bg-red-100 text-red-800 border-none hover:bg-red-200">{REPORT_STATUS_LABELS.pending}</Badge>;
      case 'in_progress': return <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-none hover:bg-amber-200">{REPORT_STATUS_LABELS.in_progress}</Badge>;
      case 'resolved': return <Badge variant="outline" className="bg-green-100 text-green-800 border-none">{REPORT_STATUS_LABELS.resolved}</Badge>;
      case 'cancelled': return <Badge variant="outline" className="bg-muted text-muted-foreground border-none">{REPORT_STATUS_LABELS.cancelled}</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <h2 className="text-2xl font-bold">إدارة البلاغات</h2>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="تصفية حسب الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              {Object.entries(REPORT_STATUS_LABELS).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>المرسل</TableHead>
              <TableHead>المركبة</TableHead>
              <TableHead>وقت البلاغ</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>تعيين لأسطى</TableHead>
              <TableHead className="text-left">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : reports?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  لا توجد بلاغات
                </TableCell>
              </TableRow>
            ) : (
              reports?.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div className="font-medium">{report.reporterName}</div>
                    <div className="text-xs text-muted-foreground" dir="ltr">{report.reporterPhone}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{report.vehicleType}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatTimeAgoArabic(report.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={report.status} 
                      onValueChange={(val) => handleStatusChange(report.id, val)}
                    >
                      <SelectTrigger className="w-[130px] h-8 border-none bg-transparent shadow-none px-0 focus:ring-0">
                        {getStatusBadge(report.status)}
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(REPORT_STATUS_LABELS).map(([key, label]) => (
                          <SelectItem key={key} value={key}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={report.mechanicId?.toString() || "none"} 
                      onValueChange={(val) => handleAssignMechanic(report.id, val)}
                    >
                      <SelectTrigger className="w-[180px] h-8 text-xs">
                        <SelectValue placeholder="لم يتم التعيين" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">-- إلغاء التعيين --</SelectItem>
                        {mechanics?.map(m => (
                          <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-left">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => viewDetails(report)}>
                        <Eye className="w-4 h-4 text-blue-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(report.id)}>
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
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>تفاصيل البلاغ #{selectedReport?.id}</DialogTitle>
          </DialogHeader>
          
          {selectedReport && (
            <div className="space-y-6 mt-4">
              <div className="flex items-center justify-between border-b pb-4">
                <div className="flex gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">المرسل</p>
                    <p className="font-bold">{selectedReport.reporterName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">الهاتف</p>
                    <p className="font-bold" dir="ltr">{selectedReport.reporterPhone}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground text-left mb-1">وقت الإرسال</p>
                  <Badge variant="outline">{new Date(selectedReport.createdAt).toLocaleString('ar-IQ')}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 p-3 rounded-xl border border-dashed">
                  <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                    <Car className="w-4 h-4" />
                    <span className="text-sm">المركبة</span>
                  </div>
                  <p className="font-medium">{selectedReport.vehicleType}</p>
                </div>
                <div className="bg-muted/30 p-3 rounded-xl border border-dashed">
                  <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">الموقع</span>
                  </div>
                  <p className="font-medium text-sm line-clamp-1">{selectedReport.addressText || "غير محدد"}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold mb-2">وصف المشكلة:</h4>
                <p className="bg-muted/30 p-4 rounded-xl text-sm leading-relaxed border border-dashed">
                  {selectedReport.description}
                </p>
              </div>

              {selectedReport.photoUrl && (
                <div>
                  <h4 className="font-bold mb-2">صورة مرفقة:</h4>
                  <div className="rounded-xl overflow-hidden border max-w-sm">
                    <img 
                      src={`/api/storage${selectedReport.photoUrl}`} 
                      alt="مرفق البلاغ" 
                      className="w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="mt-6 flex gap-2">
            {selectedReport && selectedReport.reporterPhone && (
              <Button asChild className="flex-1 gap-2 bg-green-600 hover:bg-green-700 text-white">
                <a href={`tel:${selectedReport.reporterPhone}`}>
                  <Phone className="w-4 h-4" />
                  الاتصال بالمرسل
                </a>
              </Button>
            )}
            <Button variant="outline" className="flex-1" onClick={() => setIsDialogOpen(false)}>
              إغلاق
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}