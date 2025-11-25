'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { createCustomer, updateCustomer } from '@/app/actions/customers'
import type { Customer } from '@prisma/client'

interface CustomerFormProps {
  customer?: Customer | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CustomerForm({
  customer,
  open,
  onOpenChange,
  onSuccess,
}: CustomerFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    code: customer?.code || '',
    discountRate: customer?.discountRate?.toString() || '1.0',
    contactPerson: customer?.contactPerson || '',
    companyName: customer?.companyName || '',
    phone1: customer?.phone1 || '',
    phone2: customer?.phone2 || '',
    tel: customer?.tel || '',
    fax: customer?.fax || '',
    address: customer?.address || '',
    note: customer?.note || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const data = {
        code: formData.code,
        discountRate: parseFloat(formData.discountRate) || 1.0,
        contactPerson: formData.contactPerson || undefined,
        companyName: formData.companyName || undefined,
        phone1: formData.phone1 || undefined,
        phone2: formData.phone2 || undefined,
        tel: formData.tel || undefined,
        fax: formData.fax || undefined,
        address: formData.address || undefined,
        note: formData.note || undefined,
      }

      if (customer) {
        await updateCustomer(customer.id, data)
      } else {
        await createCustomer(data)
      }

      onSuccess()
      onOpenChange(false)
      // 重置表单
      if (!customer) {
        setFormData({
          code: '',
          discountRate: '1.0',
          contactPerson: '',
          companyName: '',
          phone1: '',
          phone2: '',
          tel: '',
          fax: '',
          address: '',
          note: '',
        })
      }
    } catch (err: any) {
      setError(err.message || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{customer ? '編輯客戶' : '新增客戶'}</DialogTitle>
          <DialogDescription>
            {customer ? '修改客戶資料' : '填寫客戶基本資訊'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">
                  客編 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value })
                  }
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountRate">折數</Label>
                <Input
                  id="discountRate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={formData.discountRate}
                  onChange={(e) =>
                    setFormData({ ...formData, discountRate: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">公司名稱</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPerson">聯絡人</Label>
                <Input
                  id="contactPerson"
                  value={formData.contactPerson}
                  onChange={(e) =>
                    setFormData({ ...formData, contactPerson: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone1">行動電話1</Label>
                <Input
                  id="phone1"
                  value={formData.phone1}
                  onChange={(e) =>
                    setFormData({ ...formData, phone1: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone2">行動電話2</Label>
                <Input
                  id="phone2"
                  value={formData.phone2}
                  onChange={(e) =>
                    setFormData({ ...formData, phone2: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tel">市話</Label>
                <Input
                  id="tel"
                  value={formData.tel}
                  onChange={(e) =>
                    setFormData({ ...formData, tel: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fax">傳真</Label>
                <Input
                  id="fax"
                  value={formData.fax}
                  onChange={(e) =>
                    setFormData({ ...formData, fax: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">地址</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">備註</Label>
              <Input
                id="note"
                value={formData.note}
                onChange={(e) =>
                  setFormData({ ...formData, note: e.target.value })
                }
                disabled={loading}
              />
            </div>

            {error && (
              <div className="text-sm text-red-500 bg-red-50 p-3 rounded">
                {error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? '處理中...' : customer ? '更新' : '建立'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

