'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Edit, Trash2, Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CustomerForm } from './customer-form'
import {
  getCustomers,
  deleteCustomer,
  checkUserPermission,
} from '@/app/actions/customers'
import { exportCustomersToExcel } from '@/app/actions/export'
import type { Customer } from '@prisma/client'

export function CustomersList() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [isUser, setIsUser] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(
    null
  )
  const [exporting, setExporting] = useState(false)

  // 加载权限和客户数据
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const permission = await checkUserPermission()
      setIsAdmin(permission.isAdmin)
      setIsUser(permission.isUser)

      const data = await getCustomers(search || undefined)
      setCustomers(data)
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    loadData()
  }, [loadData])

  // 前端防护：禁止选择文字和右键（仅对 USER）
  useEffect(() => {
    if (isUser) {
      // 禁止选择文字
      document.body.style.userSelect = 'none'
      document.body.style.webkitUserSelect = 'none'

      // 禁止右键菜单
      const handleContextMenu = (e: MouseEvent) => {
        e.preventDefault()
        return false
      }

      // 禁止复制快捷键
      const handleKeyDown = (e: KeyboardEvent) => {
        if (
          (e.ctrlKey || e.metaKey) &&
          (e.key === 'c' || e.key === 'C' || e.key === 'x' || e.key === 'X')
        ) {
          e.preventDefault()
          return false
        }
      }

      document.addEventListener('contextmenu', handleContextMenu)
      document.addEventListener('keydown', handleKeyDown)

      return () => {
        document.body.style.userSelect = ''
        document.body.style.webkitUserSelect = ''
        document.removeEventListener('contextmenu', handleContextMenu)
        document.removeEventListener('keydown', handleKeyDown)
      }
    }
  }, [isUser])

  const handleAdd = () => {
    setEditingCustomer(null)
    setFormOpen(true)
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormOpen(true)
  }

  const handleDelete = (customer: Customer) => {
    setCustomerToDelete(customer)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!customerToDelete) return

    try {
      await deleteCustomer(customerToDelete.id)
      setDeleteDialogOpen(false)
      setCustomerToDelete(null)
      loadData()
    } catch (error: any) {
      alert(error.message || '删除失败')
    }
  }

  const handleExport = async () => {
    try {
      setExporting(true)
      const csvContent = await exportCustomersToExcel()

      // 创建下载链接
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `客戶資料_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error: any) {
      alert(error.message || '导出失败')
    } finally {
      setExporting(false)
    }
  }

  const handleFormSuccess = () => {
    loadData()
  }

  return (
    <div className={isUser ? 'select-none' : ''}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>客戶列表</CardTitle>
            {isAdmin && (
              <div className="flex gap-2">
                <Button onClick={handleAdd} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  新增客戶
                </Button>
                <Button
                  onClick={handleExport}
                  variant="outline"
                  size="sm"
                  disabled={exporting}
                >
                  {exporting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  匯出 Excel
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* 搜索框 */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜尋公司名稱、聯絡人或電話..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* 表格 */}
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : customers.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              沒有找到客戶資料
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>客編</TableHead>
                    <TableHead>公司名稱</TableHead>
                    <TableHead>聯絡人</TableHead>
                    <TableHead>行動電話1</TableHead>
                    <TableHead>市話</TableHead>
                    <TableHead>折數</TableHead>
                    {isAdmin && <TableHead className="text-right">操作</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">
                        {customer.code}
                      </TableCell>
                      <TableCell>{customer.companyName || '-'}</TableCell>
                      <TableCell>{customer.contactPerson || '-'}</TableCell>
                      <TableCell>{customer.phone1 || '-'}</TableCell>
                      <TableCell>{customer.tel || '-'}</TableCell>
                      <TableCell>
                        {(customer.discountRate * 100).toFixed(0)}%
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(customer)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(customer)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 添加/编辑表单 */}
      <CustomerForm
        customer={editingCustomer}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSuccess={handleFormSuccess}
      />

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認刪除</DialogTitle>
            <DialogDescription>
              您確定要刪除客戶「{customerToDelete?.companyName || customerToDelete?.code}」嗎？此操作無法復原。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              刪除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

