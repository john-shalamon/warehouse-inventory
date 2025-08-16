"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { InventoryItem } from "@/app/page" // Import the type

type AddItemDialogProps = {
  onAddItem: (item: Omit<InventoryItem, "id" | "lastUpdated">) => void
  onClose: () => void
}

export function AddItemDialog({ onAddItem, onClose }: AddItemDialogProps) {
  const [name, setName] = useState("")
  const [quantity, setQuantity] = useState(0)
  const [supplier, setSupplier] = useState("")
  const [minThreshold, setMinThreshold] = useState(0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAddItem({ name, quantity, supplier, minThreshold })
    setName("")
    setQuantity(0)
    setSupplier("")
    setMinThreshold(0)
    onClose()
  }

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Add New Inventory Item</DialogTitle>
        <DialogDescription>Fill in the details for the new warehouse component.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Item Name
            </Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="quantity" className="text-right">
              Quantity
            </Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 0)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="supplier" className="text-right">
              Supplier
            </Label>
            <Input
              id="supplier"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="minThreshold" className="text-right">
              Min Threshold
            </Label>
            <Input
              id="minThreshold"
              type="number"
              value={minThreshold}
              onChange={(e) => setMinThreshold(Number.parseInt(e.target.value) || 0)}
              className="col-span-3"
              required
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit">Add Item</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
