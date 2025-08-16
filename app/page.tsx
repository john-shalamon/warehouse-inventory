"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusCircle, FileDown } from "lucide-react"
import { InventoryTable } from "@/components/inventory-table"
import { AddItemDialog } from "@/components/add-item-dialog"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { supabase } from "@/lib/supabase" // Import Supabase client
import { useToast } from "@/hooks/use-toast" // Assuming you have useToast hook

export type InventoryItem = {
  id: string
  name: string
  quantity: number
  supplier: string
  minThreshold: number
  lastUpdated: string // ISO string or similar
}

export default function InventoryDashboard() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true)
      setError(null)
      const { data, error } = await supabase.from("inventory_items").select("*").order("name", { ascending: true })

      if (error) {
        console.error("Error fetching inventory:", error)
        setError("Failed to load inventory. Please try again.")
        toast({
          title: "Error",
          description: "Failed to load inventory.",
          variant: "destructive",
        })
      } else {
        setInventory(
          data.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            supplier: item.supplier,
            minThreshold: item.min_threshold,
            lastUpdated: new Date(item.last_updated).toISOString().split("T")[0],
          })),
        )
      }
      setLoading(false)
    }

    fetchInventory()
  }, [toast])

  const addItem = async (item: Omit<InventoryItem, "id" | "lastUpdated">) => {
    const { data, error } = await supabase
      .from("inventory_items")
      .insert({
        name: item.name,
        quantity: item.quantity,
        supplier: item.supplier,
        min_threshold: item.minThreshold,
      })
      .select()
      .single()

    if (error) {
      console.error("Error adding item:", error)
      toast({
        title: "Error",
        description: "Failed to add item.",
        variant: "destructive",
      })
      return false
    } else if (data) {
      setInventory((prev) => [
        ...prev,
        {
          id: data.id,
          name: data.name,
          quantity: data.quantity,
          supplier: data.supplier,
          minThreshold: data.min_threshold,
          lastUpdated: new Date(data.last_updated).toISOString().split("T")[0],
        },
      ])
      toast({
        title: "Success",
        description: "Item added successfully.",
      })
      return true
    }
    return false
  }

  const updateItem = async (updatedItem: InventoryItem) => {
    const { error } = await supabase
      .from("inventory_items")
      .update({
        name: updatedItem.name,
        quantity: updatedItem.quantity,
        supplier: updatedItem.supplier,
        min_threshold: updatedItem.minThreshold,
        last_updated: new Date().toISOString(),
      })
      .eq("id", updatedItem.id)

    if (error) {
      console.error("Error updating item:", error)
      toast({
        title: "Error",
        description: "Failed to update item.",
        variant: "destructive",
      })
    } else {
      setInventory((prev) =>
        prev.map((item) =>
          item.id === updatedItem.id ? { ...updatedItem, lastUpdated: new Date().toISOString().split("T")[0] } : item,
        ),
      )
      toast({
        title: "Success",
        description: "Item updated successfully.",
      })
    }
  }

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from("inventory_items").delete().eq("id", id)

    if (error) {
      console.error("Error deleting item:", error)
      toast({
        title: "Error",
        description: "Failed to delete item.",
        variant: "destructive",
      })
    } else {
      setInventory((prev) => prev.filter((item) => item.id !== id))
      toast({
        title: "Success",
        description: "Item deleted successfully.",
      })
    }
  }

  const stockIn = async (id: string, amount: number) => {
    const itemToUpdate = inventory.find((item) => item.id === id)
    if (!itemToUpdate) return

    const newQuantity = itemToUpdate.quantity + amount
    const { error } = await supabase
      .from("inventory_items")
      .update({ quantity: newQuantity, last_updated: new Date().toISOString() })
      .eq("id", id)

    if (error) {
      console.error("Error stocking in:", error)
      toast({
        title: "Error",
        description: "Failed to stock in.",
        variant: "destructive",
      })
    } else {
      setInventory((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, quantity: newQuantity, lastUpdated: new Date().toISOString().split("T")[0] }
            : item,
        ),
      )
      toast({
        title: "Success",
        description: "Stock updated successfully.",
      })
    }
  }

  const stockOut = async (id: string, amount: number) => {
    const itemToUpdate = inventory.find((item) => item.id === id)
    if (!itemToUpdate) return

    const newQuantity = Math.max(0, itemToUpdate.quantity - amount)
    const { error } = await supabase
      .from("inventory_items")
      .update({ quantity: newQuantity, last_updated: new Date().toISOString() })
      .eq("id", id)

    if (error) {
      console.error("Error stocking out:", error)
      toast({
        title: "Error",
        description: "Failed to stock out.",
        variant: "destructive",
      })
    } else {
      setInventory((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, quantity: newQuantity, lastUpdated: new Date().toISOString().split("T")[0] }
            : item,
        ),
      )
      toast({
        title: "Success",
        description: "Stock updated successfully.",
      })
    }
  }

  const filteredItems = useMemo(() => {
    return inventory.filter(
      (item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [inventory, searchTerm])

  const exportToCsv = () => {
    const headers = ["ID", "Name", "Quantity", "Supplier", "Min Threshold", "Last Updated"]
    const rows = inventory.map((item) => [
      item.id,
      item.name,
      item.quantity,
      item.supplier,
      item.minThreshold,
      item.lastUpdated,
    ])

    let csvContent = headers.join(",") + "\n"
    rows.forEach((row) => {
      csvContent += row.map((field) => `"${field}"`).join(",") + "\n"
    })

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "inventory_report.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <h1 className="text-2xl font-semibold">Warehouse Inventory</h1>
          <div className="relative ml-auto flex-1 md:grow-0">
            <Input
              type="search"
              placeholder="Search items..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Item</span>
              </Button>
            </DialogTrigger>
            <AddItemDialog onAddItem={addItem} onClose={() => setIsAddDialogOpen(false)} />
          </Dialog>
          <Button size="sm" variant="outline" className="h-8 gap-1 bg-transparent" onClick={exportToCsv}>
            <FileDown className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Export CSV</span>
          </Button>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {loading ? (
            <div className="text-center text-lg">Loading inventory...</div>
          ) : error ? (
            <div className="text-center text-lg text-red-500">{error}</div>
          ) : (
            <InventoryTable
              items={filteredItems}
              onUpdateItem={updateItem}
              onDeleteItem={deleteItem}
              onStockIn={stockIn}
              onStockOut={stockOut}
            />
          )}
        </main>
      </div>
    </div>
  )
}
