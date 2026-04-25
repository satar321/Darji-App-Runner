import { useGetStatsOverview } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, AlertTriangle, CheckCircle2, Wrench, Activity, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@workspace/replit-auth-web";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetStatsOverview();
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-8 pb-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold mb-2">لوحة الإدارة</h1>
        <p className="text-muted-foreground">مرحباً بك، {user?.firstName} في نظام إدارة دارجي.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="إجمالي الأسطوات" 
          value={stats?.totalMechanics} 
          icon={<Users className="w-5 h-5 text-blue-500" />} 
          isLoading={isLoading} 
        />
        <StatCard 
          title="متصلين الآن" 
          value={stats?.onlineMechanics} 
          icon={<Activity className="w-5 h-5 text-green-500" />} 
          isLoading={isLoading} 
        />
        <StatCard 
          title="بلاغات قيد الانتظار" 
          value={stats?.pendingReports} 
          icon={<AlertTriangle className="w-5 h-5 text-amber-500" />} 
          isLoading={isLoading} 
        />
        <StatCard 
          title="بلاغات محلولة" 
          value={stats?.resolvedReports} 
          icon={<CheckCircle2 className="w-5 h-5 text-primary" />} 
          isLoading={isLoading} 
        />
      </div>

      {/* Navigation Cards */}
      <h2 className="text-xl font-bold mt-4">إدارة النظام</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <NavCard 
          href="/admin/mechanics" 
          title="إدارة الأسطوات" 
          description="إضافة، تعديل، وإدارة بيانات الأسطوات والورش"
          icon={<Wrench className="w-8 h-8 text-primary" />}
        />
        <NavCard 
          href="/admin/reports" 
          title="إدارة البلاغات" 
          description="متابعة بلاغات الأعطال وتوجيهها للأسطوات"
          icon={<AlertTriangle className="w-8 h-8 text-amber-500" />}
        />
        {user?.role === 'owner' && (
          <NavCard 
            href="/admin/staff" 
            title="إدارة فريق العمل" 
            description="إدارة صلاحيات المشرفين والمدراء"
            icon={<ShieldIcon className="w-8 h-8 text-blue-500" />}
          />
        )}
      </div>

      {/* Charts / Lists */}
      <div className="grid lg:grid-cols-2 gap-6 mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">أكثر تخصصات مطلوبة</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {stats?.topSpecialties.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="font-medium">{item.specialty}</span>
                    <div className="flex items-center gap-3 w-1/2">
                      <div className="h-2 bg-primary/20 rounded-full flex-1 overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full" 
                          style={{ width: `${Math.max(10, (item.count / (stats.topSpecialties[0]?.count || 1)) * 100)}%` }} 
                        />
                      </div>
                      <span className="text-sm text-muted-foreground w-6 text-left">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">أنواع المركبات المسجلة</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {stats?.topVehicleTypes.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="font-medium">{item.vehicleType}</span>
                    <div className="flex items-center gap-3 w-1/2">
                      <div className="h-2 bg-secondary/30 rounded-full flex-1 overflow-hidden">
                        <div 
                          className="h-full bg-secondary rounded-full" 
                          style={{ width: `${Math.max(10, (item.count / (stats.topVehicleTypes[0]?.count || 1)) * 100)}%` }} 
                        />
                      </div>
                      <span className="text-sm text-muted-foreground w-6 text-left">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, isLoading }: { title: string, value?: number, icon: React.ReactNode, isLoading: boolean }) {
  return (
    <Card>
      <CardContent className="p-6 flex flex-col gap-2">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-sm font-medium">{title}</span>
          {icon}
        </div>
        {isLoading ? (
          <Skeleton className="h-8 w-16 mt-1" />
        ) : (
          <span className="text-3xl font-black">{value || 0}</span>
        )}
      </CardContent>
    </Card>
  );
}

function NavCard({ href, title, description, icon }: { href: string, title: string, description: string, icon: React.ReactNode }) {
  return (
    <Link href={href}>
      <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer h-full group">
        <CardContent className="p-6 flex flex-col h-full">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-muted p-3 rounded-xl group-hover:bg-primary/5 transition-colors">
              {icon}
            </div>
            <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <h3 className="font-bold text-lg mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

function ShieldIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2-1 4-2 7-2 2.5 0 4.5 1 6.5 2a1 1 0 0 1 1 1z" />
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
}