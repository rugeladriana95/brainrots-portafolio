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
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Edit, Wallet } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Cuenta = {
  id: string
  nombre: string
  descripcion: string | null
  created_at: string
}

export function CuentasTab({ searchQuery }: { searchQuery: string }) {
  const [cuentas, setCuentas] = useState<Cuenta[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCuenta, setEditingCuenta] = useState<Cuenta | null>(null)
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
  })
  const [brainrotCounts, setBrainrotCounts] = useState<Record<string, number>>({})
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchCuentas()
  }, [])

  async function fetchCuentas() {
    setIsLoading(true)
    const { data, error } = await supabase.from("cuentas").select("*").order("created_at", { ascending: false })

    if (error) {
      toast({ title: "Error", description: "No se pudieron cargar las cuentas", variant: "destructive" })
    } else {
      setCuentas(data || [])
      // Fetch brainrot counts for each cuenta
      if (data) {
        const counts: Record<string, number> = {}
        for (const cuenta of data) {
          const { count } = await supabase
            .from("asignaciones")
            .select("*", { count: "exact", head: true })
            .eq("cuenta_id", cuenta.id)
          counts[cuenta.id] = count || 0
        }
        setBrainrotCounts(counts)
      }
    }
    setIsLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const cuentaData = {
      nombre: formData.nombre,
      descripcion: formData.descripcion || null,
    }

    if (editingCuenta) {
      const { error } = await supabase.from("cuentas").update(cuentaData).eq("id", editingCuenta.id)

      if (error) {
        toast({ title: "Error", description: "No se pudo actualizar la cuenta", variant: "destructive" })
      } else {
        toast({ title: "Éxito", description: "Cuenta actualizada correctamente" })
        fetchCuentas()
        resetForm()
      }
    } else {
      const { error } = await supabase.from("cuentas").insert([cuentaData])

      if (error) {
        toast({ title: "Error", description: "No se pudo crear la cuenta", variant: "destructive" })
      } else {
        toast({ title: "Éxito", description: "Cuenta creada correctamente" })
        fetchCuentas()
        resetForm()
      }
    }
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("cuentas").delete().eq("id", id)

    if (error) {
      toast({ title: "Error", description: "No se pudo eliminar la cuenta", variant: "destructive" })
    } else {
      toast({ title: "Éxito", description: "Cuenta eliminada correctamente" })
      fetchCuentas()
    }
  }

  function resetForm() {
    setFormData({ nombre: "", descripcion: "" })
    setEditingCuenta(null)
    setIsDialogOpen(false)
  }

  function openEditDialog(cuenta: Cuenta) {
    setEditingCuenta(cuenta)
    setFormData({
      nombre: cuenta.nombre,
      descripcion: cuenta.descripcion || "",
    })
    setIsDialogOpen(true)
  }

  const filteredCuentas = cuentas.filter(
    (c) =>
      c.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.descripcion?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold">Cuentas</h2>
          <p className="text-sm text-muted-foreground">Administra las cuentas con nombres y descripciones</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Cuenta
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCuenta ? "Editar Cuenta" : "Nueva Cuenta"}</DialogTitle>
              <DialogDescription>
                {editingCuenta ? "Modifica los datos de la cuenta" : "Completa los datos para crear una nueva cuenta"}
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
                  <Label htmlFor="descripcion">Descripción</Label>
                  <Textarea
                    id="descripcion"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit">{editingCuenta ? "Actualizar" : "Crear"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Cargando cuentas...</div>
      ) : filteredCuentas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? "No se encontraron cuentas" : "No hay cuentas. Crea una para comenzar."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCuentas.map((cuenta) => (
            <Card key={cuenta.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" />
                  {cuenta.nombre}
                </CardTitle>
                {cuenta.descripcion && <CardDescription>{cuenta.descripcion}</CardDescription>}
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <p className="text-sm text-muted-foreground">
                    {brainrotCounts[cuenta.id] || 0} brainrot{brainrotCounts[cuenta.id] !== 1 ? "s" : ""} asignado
                    {brainrotCounts[cuenta.id] !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(cuenta)} className="flex-1">
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(cuenta.id)}>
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
