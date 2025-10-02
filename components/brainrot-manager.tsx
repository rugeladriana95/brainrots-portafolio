"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BrainrotsTab } from "@/components/brainrots-tab"
import { CuentasTab } from "@/components/cuentas-tab"
import { AsignacionesTab } from "@/components/asignaciones-tab"
import { EventosTab } from "@/components/eventos-tab"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { ClockWidget } from "@/components/ui/clock-widget"

export function BrainrotManager() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 text-foreground">Sistema de Gestión de Brainrots</h1>
          <p className="text-muted-foreground">Administra tus brainrots, cuentas y asignaciones</p>
        </div>
        <div className="w-full lg:w-auto lg:min-w-[400px]">
          <ClockWidget />
        </div>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Búsqueda global..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs defaultValue="brainrots" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="brainrots">Brainrots</TabsTrigger>
          <TabsTrigger value="cuentas">Cuentas</TabsTrigger>
          <TabsTrigger value="asignaciones">Asignaciones</TabsTrigger>
          <TabsTrigger value="eventos">Eventos</TabsTrigger>
        </TabsList>

        <TabsContent value="brainrots">
          <BrainrotsTab searchQuery={searchQuery} />
        </TabsContent>

        <TabsContent value="cuentas">
          <CuentasTab searchQuery={searchQuery} />
        </TabsContent>

        <TabsContent value="asignaciones">
          <AsignacionesTab searchQuery={searchQuery} />
        </TabsContent>

        <TabsContent value="eventos">
          <EventosTab searchQuery={searchQuery} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
