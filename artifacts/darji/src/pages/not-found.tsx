import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center">
      <Card className="w-full max-w-md mx-4 shadow-lg border-primary/10">
        <CardContent className="pt-8 pb-8 flex flex-col items-center text-center">
          <div className="bg-destructive/10 p-4 rounded-full mb-6">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
          <h1 className="text-3xl font-bold mb-2">404</h1>
          <h2 className="text-xl font-semibold mb-4">الصفحة غير موجودة</h2>
          <p className="text-muted-foreground mb-8 max-w-sm">
            عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها. يرجى التأكد من الرابط الصحيح.
          </p>
          <Button asChild size="lg" className="w-full max-w-xs">
            <Link href="/">العودة للرئيسية</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}