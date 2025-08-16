"use client"

import { DialogDescription } from "@/components/ui/dialog"

import type React from "react"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash, ArrowUp, ArrowDown } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import type { InventoryItem } from "@/app/page" // Import the type

type InventoryTableProps = {
  items: InventoryItem[]
  onUpdateItem: (item: InventoryItem) => void
  onDeleteItem: (id: string) => void
  onStockIn: (id: string, amount: number) => void
  onStockOut: (id: string, amount: number) => void
}

export function InventoryTable({ items, onUpdateItem, onDeleteItem, onStockIn, onStockOut }: InventoryTableProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isStockInOutDialogOpen, setIsStockInOutDialogOpen] = useState(false)
  const [currentItem, setCurrentItem] = useState<InventoryItem | null>(null)
  const [stockAmount, setStockAmount] = useState(0)
  const [stockActionType, setStockActionType] = useState<"in" | "out" | null>(null)

  const handleEditClick = (item: InventoryItem) => {
    setCurrentItem(item)
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentItem) {
      onUpdateItem(currentItem)
      setIsEditDialogOpen(false)
      setCurrentItem(null)
    }
  }

  const handleStockActionClick = (item: InventoryItem, type: "in" | "out") => {
    setCurrentItem(item)
    setStockActionType(type)
    setStockAmount(0) // Reset amount
    setIsStockInOutDialogOpen(true)
  }

  const handleConfirmStockAction = () => {
    if (currentItem && stockActionType) {
      if (stockActionType === "in") {
        onStockIn(currentItem.id, stockAmount)
      } else {
        onStockOut(currentItem.id, stockAmount)
      }
      setIsStockInOutDialogOpen(false)
      setCurrentItem(null)
      setStockActionType(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventory Items</CardTitle>
        <CardDescription>Manage your warehouse components.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead className="hidden md:table-cell">Min Threshold</TableHead>
              <TableHead className="hidden md:table-cell">Last Updated</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} className={item.quantity <= item.minThreshold ? "bg-red-50/50" : ""}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>{item.supplier}</TableCell>
                <TableCell className="hidden md:table-cell">{item.minThreshold}</TableCell>
                <TableCell className="hidden md:table-cell">{item.lastUpdated}</TableCell>
                <TableCell>
                  {item.quantity <= item.minThreshold ? (
                    <Badge variant="destructive">Low Stock</Badge>
                  ) : (
                    <Badge variant="secondary">In Stock</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleEditClick(item)}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStockActionClick(item, "in")}>
                        <ArrowUp className="mr-2 h-4 w-4" /> Stock In
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStockActionClick(item, "out")}>
                        <ArrowDown className="mr-2 h-4 w-4" /> Stock Out
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onDeleteItem(item.id)}>
                        <Trash className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      {/* Edit Item Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>Make changes to your inventory item here.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={currentItem?.name || ""}
                  onChange={(e) => setCurrentItem((prev) => (prev ? { ...prev, name: e.target.value } : null))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="quantity" className="text-right">
                  Quantity
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  value={currentItem?.quantity || 0}
                  onChange={(e) =>
                    setCurrentItem((prev) => (prev ? { ...prev, quantity: Number.parseInt(e.target.value) } : null))
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="supplier" className="text-right">
                  Supplier
                </Label>
                <Input
                  id="supplier"
                  value={currentItem?.supplier || ""}
                  onChange={(e) => setCurrentItem((prev) => (prev ? { ...prev, supplier: e.target.value } : null))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="minThreshold" className="text-right">
                  Min Threshold
                </Label>
                <Input
                  id="minThreshold"
                  type="number"
                  value={currentItem?.minThreshold || 0}
                  onChange={(e) =>
                    setCurrentItem((prev) => (prev ? { ...prev, minThreshold: Number.parseInt(e.target.value) } : null))
                  }
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Stock In/Out Dialog */}
      <Dialog open={isStockInOutDialogOpen} onOpenChange={setIsStockInOutDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {stockActionType === "in" ? "Stock In" : "Stock Out"} for {currentItem?.name}
            </DialogTitle>
            <DialogDescription>
              Enter the amount to {stockActionType === "in" ? "add to" : "remove from"} stock.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="stock-amount" className="text-right">
                Amount
              </Label>
              <Input
                id="stock-amount"
                type="number"
                value={stockAmount}
                onChange={(e) => setStockAmount(Number.parseInt(e.target.value) || 0)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleConfirmStockAction}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
