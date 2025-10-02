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
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Edit, Upload, Grid3x3, List } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { formatPrice } from "@/lib/utils"

type Brainrot = {
  id: string
  nombre: string
  descripcion: string | null
  imagen_url: string | null
  precio_compra: number
  precio_ganancia: number
  rareza: string | null
  created_at: string
}

type ViewMode = "grid" | "list"

export function BrainrotsTab({ searchQuery }: { searchQuery: string }) {
  const [brainrots, setBrainrots] = useState<Brainrot[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBrainrot, setEditingBrainrot] = useState<Brainrot | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>("grid")
  const [selectedBrainrot, setSelectedBrainrot] = useState<Brainrot | null>(null)
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false)
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    imagen_url: "",
    precio_compra: "0",
    precio_ganancia: "0",
    rareza: "",
  })
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchBrainrots()
  }, [])

  async function fetchBrainrots() {
    setIsLoading(true)
    const { data, error } = await supabase.from("brainrots").select("*").order("created_at", { ascending: false })

    if (error) {
      toast({ title: "Error", description: "No se pudieron cargar los brainrots", variant: "destructive" })
    } else {
      setBrainrots(data || [])
    }
    setIsLoading(false)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile()
        if (blob) {
          setSelectedFile(blob)
          const reader = new FileReader()
          reader.onloadend = () => {
            setPreviewUrl(reader.result as string)
          }
          reader.readAsDataURL(blob)
          toast({
            title: "Imagen pegada",
            description: "Imagen del portapapeles cargada correctamente",
          })
          break
        }
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const precioCompra = Number.parseFloat(formData.precio_compra)
    const precioGanancia = Number.parseFloat(formData.precio_ganancia)

    if (isNaN(precioCompra)) {
      toast({ title: "Error", description: "El precio de compra debe ser un número válido", variant: "destructive" })
      return
    }

    if (isNaN(precioGanancia)) {
      toast({ title: "Error", description: "El precio de ganancia debe ser un número válido", variant: "destructive" })
      return
    }

    setIsUploading(true)

    try {
      let imagenUrl = formData.imagen_url

      if (selectedFile) {
        const uploadFormData = new FormData()
        uploadFormData.append("file", selectedFile)

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadFormData,
        })

        if (!uploadResponse.ok) {
          const errorData = await uploadResponse.json()
          throw new Error(errorData.error || "Error al subir la imagen")
        }

        const { url } = await uploadResponse.json()
        imagenUrl = url
      }

      const brainrotData = {
        nombre: formData.nombre,
        descripcion: formData.descripcion || null,
        imagen_url: imagenUrl || null,
        precio_compra: precioCompra,
        precio_ganancia: precioGanancia,
        rareza: formData.rareza || null,
      }

      if (editingBrainrot) {
        const { error } = await supabase.from("brainrots").update(brainrotData).eq("id", editingBrainrot.id)

        if (error) {
          toast({ title: "Error", description: "No se pudo actualizar el brainrot", variant: "destructive" })
        } else {
          toast({ title: "Éxito", description: "Brainrot actualizado correctamente" })
          fetchBrainrots()
          resetForm()
        }
      } else {
        const { error } = await supabase.from("brainrots").insert([brainrotData])

        if (error) {
          toast({ title: "Error", description: "No se pudo crear el brainrot", variant: "destructive" })
        } else {
          toast({ title: "Éxito", description: "Brainrot creado correctamente" })
          fetchBrainrots()
          resetForm()
        }
      }
    } catch (error) {
      console.error("Error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo procesar la solicitud",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("brainrots").delete().eq("id", id)

    if (error) {
      toast({ title: "Error", description: "No se pudo eliminar el brainrot", variant: "destructive" })
    } else {
      toast({ title: "Éxito", description: "Brainrot eliminado correctamente" })
      fetchBrainrots()
    }
  }

  function resetForm() {
    setFormData({ nombre: "", descripcion: "", imagen_url: "", precio_compra: "0", precio_ganancia: "0", rareza: "" })
    setEditingBrainrot(null)
    setSelectedFile(null)
    setPreviewUrl(null)
    setIsDialogOpen(false)
  }

  function openEditDialog(brainrot: Brainrot) {
    setEditingBrainrot(brainrot)
    setFormData({
      nombre: brainrot.nombre,
      descripcion: brainrot.descripcion || "",
      imagen_url: brainrot.imagen_url || "",
      precio_compra: brainrot.precio_compra.toString(),
      precio_ganancia: brainrot.precio_ganancia.toString(),
      rareza: brainrot.rareza || "",
    })
    setPreviewUrl(brainrot.imagen_url)
    setIsDialogOpen(true)
  }

  function openDetailSheet(brainrot: Brainrot) {
    setSelectedBrainrot(brainrot)
    setIsDetailSheetOpen(true)
  }

  const filteredBrainrots = brainrots.filter(
    (b) =>
      b.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.descripcion?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.rareza?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold">Brainrots</h2>
          <p className="text-sm text-muted-foreground">Agrega y gestiona tus brainrots con imágenes y precios</p>
        </div>
        <div className="flex gap-2">
          <div className="flex gap-2 mr-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("grid")}
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()}>
                <Plus className="mr-2 h-4 w-4" />
                Agregar Brainrot
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingBrainrot ? "Editar Brainrot" : "Nuevo Brainrot"}</DialogTitle>
                <DialogDescription>
                  {editingBrainrot
                    ? "Modifica los datos del brainrot"
                    : "Completa los datos para crear un nuevo brainrot"}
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
                  <div className="grid gap-2">
                    <Label htmlFor="imagen">Imagen</Label>
                    <div
                      className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary transition-colors"
                      onPaste={handlePaste}
                      tabIndex={0}
                    >
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Arrastra una imagen, haz clic para seleccionar, o pega desde el portapapeles
                      </p>
                      <Input id="imagen" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById("imagen")?.click()}
                      >
                        Seleccionar archivo
                      </Button>
                    </div>
                    {previewUrl && (
                      <div className="mt-4">
                        <img
                          src={previewUrl || "/placeholder.svg"}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">O ingresa una URL de imagen directamente:</p>
                    <Input
                      id="imagen_url"
                      type="url"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={formData.imagen_url}
                      onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="precio_compra">Precio de Compra</Label>
                      <Input
                        id="precio_compra"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.precio_compra}
                        onChange={(e) => setFormData({ ...formData, precio_compra: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="precio_ganancia">Precio de Ganancia</Label>
                      <Input
                        id="precio_ganancia"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.precio_ganancia}
                        onChange={(e) => setFormData({ ...formData, precio_ganancia: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="rareza">Rareza</Label>
                    <Input
                      id="rareza"
                      placeholder="Ej: Común, Raro, Épico, Legendario"
                      value={formData.rareza}
                      onChange={(e) => setFormData({ ...formData, rareza: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isUploading}>
                    {isUploading ? "Subiendo..." : editingBrainrot ? "Actualizar" : "Crear"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Cargando brainrots...</div>
      ) : filteredBrainrots.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? "No se encontraron brainrots" : "No hay brainrots. Crea uno para comenzar."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBrainrots.map((brainrot) => (
                <Card key={brainrot.id}>
                  {brainrot.imagen_url && (
                    <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-muted">
                      <img
                        src={brainrot.imagen_url || "/placeholder.svg"}
                        alt={brainrot.nombre}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <span className="text-lg">{brainrot.nombre}</span>
                      <span className="text-sm font-semibold text-green-600">
                        ${formatPrice(brainrot.precio_ganancia)}
                      </span>
                    </CardTitle>
                    {brainrot.descripcion && <CardDescription>{brainrot.descripcion}</CardDescription>}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge variant="outline" className="text-xs">
                        Compra: ${formatPrice(brainrot.precio_compra)}
                      </Badge>
                      {brainrot.rareza && (
                        <Badge variant="secondary" className="text-xs">
                          {brainrot.rareza}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(brainrot)} className="flex-1">
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(brainrot.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {viewMode === "list" && (
            <div className="space-y-4">
              {filteredBrainrots.map((brainrot) => (
                <Card
                  key={brainrot.id}
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => openDetailSheet(brainrot)}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {brainrot.imagen_url && (
                        <img
                          src={brainrot.imagen_url || "/placeholder.svg"}
                          alt={brainrot.nombre}
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-xl font-bold">{brainrot.nombre}</h3>
                            {brainrot.rareza && (
                              <Badge variant="secondary" className="text-xs mt-1">
                                {brainrot.rareza}
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                openEditDialog(brainrot)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDelete(brainrot.id)
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                          {brainrot.descripcion || "Sin descripción"}
                        </p>
                        <div className="flex gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Compra: </span>
                            <span className="font-semibold">${formatPrice(brainrot.precio_compra)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Ganancia: </span>
                            <span className="font-semibold text-green-600">
                              ${formatPrice(brainrot.precio_ganancia)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <Sheet open={isDetailSheetOpen} onOpenChange={setIsDetailSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedBrainrot && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedBrainrot.nombre}</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                {selectedBrainrot.imagen_url && (
                  <img
                    src={selectedBrainrot.imagen_url || "/placeholder.svg"}
                    alt={selectedBrainrot.nombre}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                )}
                <div className="space-y-4">
                  {selectedBrainrot.rareza && (
                    <div>
                      <Label className="text-muted-foreground">Rareza</Label>
                      <p className="text-lg font-semibold mt-1">{selectedBrainrot.rareza}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-muted-foreground">Precio de Compra</Label>
                    <p className="text-lg font-semibold mt-1">${formatPrice(selectedBrainrot.precio_compra)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Precio de Ganancia</Label>
                    <p className="text-lg font-semibold text-green-600 mt-1">
                      ${formatPrice(selectedBrainrot.precio_ganancia)}
                    </p>
                  </div>
                  {selectedBrainrot.descripcion && (
                    <div>
                      <Label className="text-muted-foreground">Descripción</Label>
                      <p className="text-sm mt-1 leading-relaxed">{selectedBrainrot.descripcion}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-muted-foreground">Fecha de Creación</Label>
                    <p className="text-sm mt-1">
                      {new Date(selectedBrainrot.created_at).toLocaleDateString("es-ES", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    className="flex-1"
                    onClick={() => {
                      setIsDetailSheetOpen(false)
                      openEditDialog(selectedBrainrot)
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => {
                      handleDelete(selectedBrainrot.id)
                      setIsDetailSheetOpen(false)
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Eliminar
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
