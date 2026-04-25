import {
  useListStaff,
  useSetStaffRole,
  getListStaffQueryKey,
  type SetStaffRoleBodyRole,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, ShieldAlert, User as UserIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@workspace/replit-auth-web";

export default function AdminStaff() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: staff, isLoading } = useListStaff();
  const setStaffRole = useSetStaffRole();

  const handleRoleChange = (userId: string, newRole: any) => {
    setStaffRole.mutate(
      { data: { userId, role: newRole as SetStaffRoleBodyRole } },
      {
        onSuccess: () => {
          toast.success("تم تحديث الصلاحية بنجاح");
          queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
        },
        onError: () => toast.error("حدث خطأ أثناء التحديث"),
      }
    );
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'owner': return <ShieldCheck className="w-4 h-4 text-blue-500" />;
      case 'supervisor': return <ShieldAlert className="w-4 h-4 text-amber-500" />;
      default: return <UserIcon className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRoleLabel = (role: string) => {
    switch(role) {
      case 'owner': return 'المالك';
      case 'supervisor': return 'مشرف';
      case 'user': return 'مستخدم عادي';
      default: return role;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">إدارة فريق العمل</h2>
      </div>

      <div className="bg-blue-50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300 p-4 rounded-xl border border-blue-200 dark:border-blue-900 flex items-start gap-3 text-sm">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          هذه الصفحة متاحة للمالك فقط. يمكن للمالك ترقية المستخدمين إلى مشرفين لإدارة الأسطوات والبلاغات. لا يمكن تغيير صلاحيات المالك.
        </p>
      </div>

      <div className="border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>المستخدم</TableHead>
              <TableHead>البريد الإلكتروني</TableHead>
              <TableHead>تاريخ الانضمام</TableHead>
              <TableHead>الصلاحية الحالية</TableHead>
              <TableHead>تغيير الصلاحية</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : staff?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  لا يوجد مستخدمين
                </TableCell>
              </TableRow>
            ) : (
              staff?.map((member) => {
                const isOwner = member.role === 'owner';
                const isSelf = user?.id === member.id;
                
                return (
                  <TableRow key={member.id} className={isOwner ? "bg-muted/30" : ""}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {member.profileImageUrl ? (
                          <img src={member.profileImageUrl} alt="" className="w-8 h-8 rounded-full border" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                            {member.firstName?.charAt(0) || 'م'}
                          </div>
                        )}
                        <div>
                          <div className="font-medium flex items-center gap-1.5">
                            {member.firstName} {member.lastName}
                            {isSelf && <Badge variant="secondary" className="text-[10px] h-4 px-1">أنت</Badge>}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground" dir="ltr">{member.email}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(member.createdAt).toLocaleDateString('ar-IQ')}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex w-fit items-center gap-1">
                        {getRoleIcon(member.role)}
                        {getRoleLabel(member.role)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select 
                        disabled={isOwner || isSelf} 
                        value={member.role}
                        onValueChange={(val) => handleRoleChange(member.id, val)}
                      >
                        <SelectTrigger className="w-[160px] h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="supervisor">مشرف (Supervisor)</SelectItem>
                          <SelectItem value="user">مستخدم عادي (User)</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}