"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Trash2, Tag } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import DashboardCard from "@/components/ui/dashboard-card"
import { formatPrice } from "@/lib/utils"

interface Brainrot {
  id: string
  nombre: string
  imagen_url: string | null
  precio_compra: number
  precio_ganancia: number
  rareza: string | null
  descripcion: string | null
}

interface Account {
  id: string
  nombre: string
  descripcion: string | null
}

interface Assignment {
  id: string
  cuenta_id: string
  brainrot_id: string
}

interface Event {
  id: string
  nombre: string
  color: string
}

interface AssignmentEvent {
  asignacion_id: string
  evento_id: string
}

export function AsignacionesTab({ searchQuery }: { searchQuery: string }) {
  const [brainrots, setBrainrots] = useState<Brainrot[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [assignmentEvents, setAssignmentEvents] = useState<AssignmentEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [addBrainrotDialog, setAddBrainrotDialog] = useState<{
    open: boolean
    accountId: string | null
  }>({ open: false, accountId: null })
  const [localSearchQuery, setLocalSearchQuery] = useState("")

  const [editEventsDialog, setEditEventsDialog] = useState<{
    open: boolean
    accountId: string | null
    brainrotId: string | null
  }>({ open: false, accountId: null, brainrotId: null })

  const { toast } = useToast()
  const supabase = createClient()

  const fetchData = async () => {
    try {
      const [brainrotsRes, accountsRes, assignmentsRes, eventsRes] = await Promise.all([
        supabase.from("brainrots").select("*").order("nombre"),
        supabase.from("cuentas").select("*").order("nombre"),
        supabase.from("asignaciones").select("id, cuenta_id, brainrot_id"),
        supabase.from("eventos").select("*").order("nombre"),
      ])

      if (brainrotsRes.error) throw brainrotsRes.error
      if (accountsRes.error) throw accountsRes.error
      if (assignmentsRes.error) throw assignmentsRes.error
      if (eventsRes.error) throw eventsRes.error

      setBrainrots(brainrotsRes.data || [])
      setAccounts(accountsRes.data || [])
      setAssignments(assignmentsRes.data || [])
      setEvents(eventsRes.data || [])
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAssignmentEvents = async () => {
    try {
      const { data, error } = await supabase.from("asignacion_eventos").select("*")
      if (error) throw error
      setAssignmentEvents(data || [])
    } catch (error) {
      console.error("Error fetching assignment events:", error)
    }
  }

  useEffect(() => {
    fetchData()
    fetchAssignmentEvents()
  }, [])

  const addBrainrotToAccount = async (accountId: string, brainrotId: string) => {
    try {
      const { error } = await supabase.from("asignaciones").insert({ cuenta_id: accountId, brainrot_id: brainrotId })

      if (error) throw error

      await fetchData()
      toast({
        title: "Éxito",
        description: "Brainrot agregado correctamente",
      })

      setAddBrainrotDialog({ open: false, accountId: null })
      setLocalSearchQuery("")
    } catch (error: any) {
      console.error("Error adding brainrot:", error)
      toast({
        title: "Error",
        description: error.message?.includes("duplicate")
          ? "Este brainrot ya está asignado a esta cuenta"
          : "No se pudo agregar el brainrot",
        variant: "destructive",
      })
    }
  }

  const removeBrainrotFromAccount = async (accountId: string, brainrotId: string) => {
    try {
      const { error } = await supabase
        .from("asignaciones")
        .delete()
        .eq("cuenta_id", accountId)
        .eq("brainrot_id", brainrotId)

      if (error) throw error

      await fetchData()
      toast({
        title: "Éxito",
        description: "Brainrot eliminado correctamente",
      })
    } catch (error) {
      console.error("Error removing brainrot:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar el brainrot",
        variant: "destructive",
      })
    }
  }

  const getAccountBrainrots = (accountId: string) => {
    return assignments
      .filter((a) => a.cuenta_id === accountId)
      .map((a) => brainrots.find((b) => b.id === a.brainrot_id))
      .filter(Boolean) as Brainrot[]
  }

  const getAvailableBrainrots = (accountId: string) => {
    const assignedIds = new Set(assignments.filter((a) => a.cuenta_id === accountId).map((a) => a.brainrot_id))
    return brainrots.filter((b) => !assignedIds.has(b.id))
  }

  const getAssignmentId = (accountId: string, brainrotId: string) => {
    const assignment = assignments.find((a) => a.cuenta_id === accountId && a.brainrot_id === brainrotId)
    return assignment?.id || null
  }

  const getAssignmentEvents = (accountId: string, brainrotId: string) => {
    const assignmentId = getAssignmentId(accountId, brainrotId)
    if (!assignmentId) return []

    return assignmentEvents
      .filter((ae) => ae.asignacion_id === assignmentId)
      .map((ae) => events.find((e) => e.id === ae.evento_id))
      .filter(Boolean) as Event[]
  }

  const toggleEventForAssignment = async (accountId: string, brainrotId: string, eventId: string) => {
    const assignmentId = getAssignmentId(accountId, brainrotId)
    if (!assignmentId) return

    const isSelected = assignmentEvents.some((ae) => ae.asignacion_id === assignmentId && ae.evento_id === eventId)

    try {
      if (isSelected) {
        const { error } = await supabase
          .from("asignacion_eventos")
          .delete()
          .eq("asignacion_id", assignmentId)
          .eq("evento_id", eventId)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from("asignacion_eventos")
          .insert({ asignacion_id: assignmentId, evento_id: eventId })

        if (error) throw error
      }

      await fetchAssignmentEvents()
      toast({
        title: "Éxito",
        description: isSelected ? "Evento eliminado" : "Evento agregado",
      })
    } catch (error: any) {
      console.error("Error toggling event:", error)
      toast({
        title: "Error",
        description: "No se pudo actualizar el evento",
        variant: "destructive",
      })
    }
  }

  const filteredAccounts = accounts.filter((account) => {
    if (!searchQuery) return true
    const accountBrainrots = getAccountBrainrots(account.id)
    return (
      account.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.descripcion?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      accountBrainrots.some((b) => b.nombre.toLowerCase().includes(searchQuery.toLowerCase()))
    )
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-lg">Cargando...</p>
      </div>
    )
  }

  if (brainrots.length === 0 || accounts.length === 0) {
    return (
      <div>
        <h2 className="text-2xl font-semibold mb-6">Asignación de Brainrots</h2>
        <DashboardCard intent={brainrots.length === 0 ? "default" : "success"}>
          <div className="py-12">
            <p className="text-center text-muted-foreground text-lg">
              {brainrots.length === 0
                ? "Primero agrega brainrots para poder asignarlos."
                : "Primero agrega cuentas para poder asignar brainrots."}
            </p>
          </div>
        </DashboardCard>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Asignación de Brainrots</h2>
        <p className="text-sm text-muted-foreground">Asigna brainrots a cada cuenta de forma visual</p>
      </div>

      <div className="space-y-6">
        {filteredAccounts.map((account) => {
          const accountBrainrots = getAccountBrainrots(account.id)

          return (
            <DashboardCard
              key={account.id}
              title={account.nombre}
              intent={accountBrainrots.length > 0 ? "success" : "default"}
              addon={
                <div className="text-right">
                  <Badge variant="secondary" className="text-lg px-4 py-2">
                    {accountBrainrots.length} brainrots
                  </Badge>
                </div>
              }
            >
              {account.descripcion && <p className="text-sm text-muted-foreground mb-4">{account.descripcion}</p>}

              <div className="space-y-4">
                <Button
                  onClick={() => setAddBrainrotDialog({ open: true, accountId: account.id })}
                  className="w-full"
                  variant="outline"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Brainrot
                </Button>

                {accountBrainrots.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No hay brainrots asignados a esta cuenta. Haz clic en "Agregar Brainrot" para comenzar.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {accountBrainrots.map((brainrot) => {
                      const brainrotEvents = getAssignmentEvents(account.id, brainrot.id)

                      return (
                        <div
                          key={brainrot.id}
                          className="flex flex-col gap-2 rounded-lg p-3 border-2 border-border bg-card"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={brainrot.imagen_url || "/placeholder.svg"}
                              alt={brainrot.nombre}
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium">{brainrot.nombre}</p>
                              <p className="text-xs text-muted-foreground">
                                Compra: ${formatPrice(brainrot.precio_compra)}
                              </p>
                              <p className="text-xs text-green-600 font-semibold">
                                Ganancia: ${formatPrice(brainrot.precio_ganancia)}
                              </p>
                              {brainrot.rareza && (
                                <Badge variant="outline" className="text-xs mt-1">
                                  {brainrot.rareza}
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-col gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() =>
                                  setEditEventsDialog({
                                    open: true,
                                    accountId: account.id,
                                    brainrotId: brainrot.id,
                                  })
                                }
                              >
                                <Tag className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => removeBrainrotFromAccount(account.id, brainrot.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          {brainrotEvents.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {brainrotEvents.map((event) => (
                                <Badge
                                  key={event.id}
                                  style={{ backgroundColor: event.color }}
                                  className="text-white text-xs"
                                >
                                  {event.nombre}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </DashboardCard>
          )
        })}
      </div>

      <Dialog
        open={addBrainrotDialog.open}
        onOpenChange={(open) => {
          setAddBrainrotDialog({ ...addBrainrotDialog, open })
          if (!open) setLocalSearchQuery("")
        }}
      >
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Agregar Brainrot</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 flex-1 overflow-hidden">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o rareza..."
                value={localSearchQuery}
                onChange={(e) => setLocalSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {addBrainrotDialog.accountId && (
              <div className="flex-1 overflow-y-auto">
                {(() => {
                  const available = getAvailableBrainrots(addBrainrotDialog.accountId)
                  const filtered = localSearchQuery.trim()
                    ? available.filter(
                        (b) =>
                          b.nombre.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
                          b.rareza?.toLowerCase().includes(localSearchQuery.toLowerCase()),
                      )
                    : available

                  if (filtered.length === 0) {
                    return (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        {available.length === 0
                          ? "Todos los brainrots ya están asignados a esta cuenta"
                          : "No se encontraron brainrots con ese criterio"}
                      </p>
                    )
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {filtered.map((brainrot) => (
                        <button
                          key={brainrot.id}
                          type="button"
                          className="flex items-start gap-3 p-3 rounded-lg border-2 border-border hover:border-primary transition-all text-left"
                          onClick={() => addBrainrotToAccount(addBrainrotDialog.accountId!, brainrot.id)}
                        >
                          <img
                            src={brainrot.imagen_url || "/placeholder.svg"}
                            alt={brainrot.nombre}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{brainrot.nombre}</p>
                            <p className="text-xs text-muted-foreground">
                              Compra: ${formatPrice(brainrot.precio_compra)}
                            </p>
                            <p className="text-xs text-green-600 font-semibold">
                              Ganancia: ${formatPrice(brainrot.precio_ganancia)}
                            </p>
                            {brainrot.rareza && (
                              <Badge variant="outline" className="text-xs mt-1">
                                {brainrot.rareza}
                              </Badge>
                            )}
                          </div>
                          <Plus className="h-5 w-5 text-primary" />
                        </button>
                      ))}
                    </div>
                  )
                })()}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editEventsDialog.open} onOpenChange={(open) => setEditEventsDialog({ ...editEventsDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Eventos</DialogTitle>
          </DialogHeader>
          {editEventsDialog.accountId && editEventsDialog.brainrotId && (
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">Selecciona los eventos para este brainrot</p>
              {events.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No hay eventos creados. Ve a la sección de Eventos para crear algunos.
                </p>
              ) : (
                <div className="space-y-2">
                  {events.map((event) => {
                    const isSelected = getAssignmentEvents(
                      editEventsDialog.accountId!,
                      editEventsDialog.brainrotId!,
                    ).some((e) => e.id === event.id)

                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() =>
                          toggleEventForAssignment(editEventsDialog.accountId!, editEventsDialog.brainrotId!, event.id)
                        }
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                          isSelected ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                        }`}
                      >
                        <Tag className="h-5 w-5" style={{ color: event.color }} />
                        <Badge style={{ backgroundColor: event.color }} className="text-white">
                          {event.nombre}
                        </Badge>
                        {isSelected && <span className="ml-auto text-sm text-primary">✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
