"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Edit, Tag } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

type Evento = {
  id: string
  nombre: string
  color: string
  created_at: string
}

const PRESET_COLORS = [
  "#ef4444", // red
  "#f59e0b", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#10b981", // emerald
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#a855f7", // purple
  "#ec4899", // pink
]

export function EventosTab({ searchQuery }: { searchQuery: string }) {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEvento, setEditingEvento] = useState<Evento | null>(null)
  const [formData, setFormData] = useState({
    nombre: "",
    color: "#3b82f6",
  })
  const [usageCounts, setUsageCounts] = useState<Record<string, number>>({})
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchEventos()
  }, [])

  async function fetchEventos() {
    setIsLoading(true)
    const { data, error } = await supabase.from("eventos").select("*").order("created_at", { ascending: false })

    if (error) {
      toast({ title: "Error", description: "No se pudieron cargar los eventos", variant: "destructive" })
    } else {
      setEventos(data || [])
      if (data) {
        const counts: Record<string, number> = {}
        for (const evento of data) {
          const { count } = await supabase
            .from("asignaciones")
            .select("*", { count: "exact", head: true })
            .eq("evento_id", evento.id)
          counts[evento.id] = count || 0
        }
        setUsageCounts(counts)
      }
    }
    setIsLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const eventoData = {
      nombre: formData.nombre,
      color: formData.color,
    }

    if (editingEvento) {
      const { error } = await supabase.from("eventos").update(eventoData).eq("id", editingEvento.id)

      if (error) {
        toast({ title: "Error", description: "No se pudo actualizar el evento", variant: "destructive" })
      } else {
        toast({ title: "Éxito", description: "Evento actualizado correctamente" })
        fetchEventos()
        resetForm()
      }
    } else {
      const { error } = await supabase.from("eventos").insert([eventoData])

      if (error) {
        toast({ title: "Error", description: "No se pudo crear el evento", variant: "destructive" })
      } else {
        toast({ title: "Éxito", description: "Evento creado correctamente" })
        fetchEventos()
        resetForm()
      }
    }
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("eventos").delete().eq("id", id)

    if (error) {
      toast({ title: "Error", description: "No se pudo eliminar el evento", variant: "destructive" })
    } else {
      toast({ title: "Éxito", description: "Evento eliminado correctamente" })
      fetchEventos()
    }
  }

  function resetForm() {
    setFormData({ nombre: "", color: "#3b82f6" })
    setEditingEvento(null)
    setIsDialogOpen(false)
  }

  function openEditDialog(evento: Evento) {
    setEditingEvento(evento)
    setFormData({
      nombre: evento.nombre,
      color: evento.color,
    })
    setIsDialogOpen(true)
  }

  const filteredEventos = eventos.filter((e) => e.nombre.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold">Eventos/Tags</h2>
          <p className="text-sm text-muted-foreground">Crea tags para organizar tus asignaciones</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Evento
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingEvento ? "Editar Evento" : "Nuevo Evento"}</DialogTitle>
              <DialogDescription>
                {editingEvento ? "Modifica los datos del evento" : "Completa los datos para crear un nuevo evento"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="color">Color</Label>
                  <div className="flex gap-2 flex-wrap">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-10 h-10 rounded-md border-2 transition-all ${
                          formData.color === color ? "border-foreground scale-110" : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setFormData({ ...formData, color })}
                      />
                    ))}
                  </div>
                  <Input
                    id="color"
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full h-12 mt-2"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit">{editingEvento ? "Actualizar" : "Crear"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Cargando eventos...</div>
      ) : filteredEventos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? "No se encontraron eventos" : "No hay eventos. Crea uno para comenzar."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredEventos.map((evento) => (
            <Card key={evento.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: evento.color }} />
                  {evento.nombre}
                </CardTitle>
                <CardDescription>
                  Usado en {usageCounts[evento.id] || 0} asignacion{usageCounts[evento.id] !== 1 ? "es" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Badge variant="outline" style={{ borderColor: evento.color, color: evento.color }}>
                    <Tag className="mr-1 h-3 w-3" />
                    {evento.nombre}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(evento)} className="flex-1">
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(evento.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
