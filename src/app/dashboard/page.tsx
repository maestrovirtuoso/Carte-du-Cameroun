import { AppSidebar } from "@/components/app-sidebar";
import CameroonMap from  "@/components/Com-Map/CameroonMap"
import LeafletPolygonMap from "@/components/LeafletPolygonMap"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function Page() {
  return (
    <SidebarProvider>
      <AppSidebar />
        <SidebarInset className="h-screen flex flex-col">
        <div className="flex flex-col h-full p-6 gap-4">
          {/* Carte principale */}
          <Card className="flex-1 flex flex-col min-h-0">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="text-md">Carte de l'activité</CardTitle>
                </div>
                </CardHeader>
            <CardContent className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 bg-muted/10 border rounded-lg overflow-hidden flex flex-col min-h-0">
                <div className="p-2 bg-gray-100 border-b flex-shrink-0">
                  <h3 className="text-lg font-medium text-center">Carte Interactive</h3>
                </div>
                <div className="flex-1 min-h-0">
      {/* Intégration du composant Map */}
      <CameroonMap/>
    
    </div>
  </div>
</CardContent>

              </Card>
              
             
         

          
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}