'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CustomerCombobox } from '@/components/customers/customer-combobox'
import {
  getCategories,
  getAreasByCategory,
  getDaysByCategoryAndArea,
  getProductPriceByFilters,
  createDailyOrder,
  checkUserPermission,
} from '@/app/actions/daily-orders'
import { Loader2 } from 'lucide-react'

interface Customer {
  id: number
  code: string
  companyName: string | null
  contactPerson: string | null
  discountRate: number
}

export function DailyOrderForm() {
  const [loading, setLoading] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // 表单数据
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [category, setCategory] = useState<string>('')
  const [area, setArea] = useState<string>('')
  const [days, setDays] = useState<number | null>(null)
  const [headcount, setHeadcount] = useState<number>(1)
  const [cashDiscount, setCashDiscount] = useState<number>(0)
  const [note, setNote] = useState<string>('')

  // 选项数据
  const [categories, setCategories] = useState<string[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [daysOptions, setDaysOptions] = useState<number[]>([])

  // 计算数据
  const [unitPrice, setUnitPrice] = useState<number>(0)
  const [unitCost, setUnitCost] = useState<number>(0)
  const [receivableAmount, setReceivableAmount] = useState<number>(0)
  const [profit, setProfit] = useState<number>(0)

  // 加载权限和类别
  useEffect(() => {
    async function loadData() {
      const permission = await checkUserPermission()
      setIsAdmin(permission.isAdmin)

      const cats = await getCategories()
      setCategories(cats)
    }
    loadData()
  }, [])

  // 当类别改变时，加载地区
  useEffect(() => {
    if (category) {
      async function loadAreas() {
        const areasData = await getAreasByCategory(category)
        setAreas(areasData)
        setArea('')
        setDays(null)
        setDaysOptions([])
      }
      loadAreas()
    } else {
      setAreas([])
      setArea('')
      setDays(null)
      setDaysOptions([])
    }
  }, [category])

  // 当地区和类别改变时，加载天数
  useEffect(() => {
    if (category && area) {
      async function loadDays() {
        const daysData = await getDaysByCategoryAndArea(category, area)
        setDaysOptions(daysData)
        setDays(null)
      }
      loadDays()
    } else {
      setDaysOptions([])
      setDays(null)
    }
  }, [category, area])

  // 当类别、地区、天数都选择后，加载产品价格
  useEffect(() => {
    if (category && area && days) {
      async function loadProductPrice() {
        const productPrice = await getProductPriceByFilters(
          category,
          area,
          days
        )
        if (productPrice) {
          setUnitPrice(productPrice.price)
          setUnitCost(productPrice.cost || 0)
        } else {
          setUnitPrice(0)
          setUnitCost(0)
        }
      }
      loadProductPrice()
    } else {
      setUnitPrice(0)
      setUnitCost(0)
    }
  }, [category, area, days])

  // 实时计算应收金额和利润
  useEffect(() => {
    const receivable = unitPrice * headcount
    setReceivableAmount(receivable)

    const profitValue = receivable - cashDiscount - unitCost * headcount
    setProfit(profitValue)
  }, [unitPrice, headcount, cashDiscount, unitCost])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    if (!customer) {
      setError('請選擇客戶')
      setLoading(false)
      return
    }

    if (!category || !area || !days) {
      setError('請完整選擇產品（類別、地區、天數）')
      setLoading(false)
      return
    }

    try {
      const productPrice = await getProductPriceByFilters(category, area, days)
      if (!productPrice) {
        throw new Error('找不到對應的產品價格')
      }

      await createDailyOrder({
        date: new Date(date),
        customerId: customer.id,
        productPriceId: productPrice.id,
        headcount,
        unitPrice: productPrice.price,
        unitCost: productPrice.cost || 0,
        cashDiscount,
        receivableAmount,
        profit,
        note: note || undefined,
      })

      setSuccess(true)
      // 重置表单
      setCustomer(null)
      setCategory('')
      setArea('')
      setDays(null)
      setHeadcount(1)
      setCashDiscount(0)
      setNote('')
      setUnitPrice(0)
      setUnitCost(0)

      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      setError(err.message || '建立訂單失敗')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>新增日報表訂單</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 旅遊日期 */}
          <div className="space-y-2">
            <Label htmlFor="date">
              旅遊日期 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* 客戶選擇 */}
          <div className="space-y-2">
            <Label>
              客戶 <span className="text-red-500">*</span>
            </Label>
            <CustomerCombobox value={customer} onSelect={setCustomer} />
            {customer && (
              <p className="text-sm text-muted-foreground">
                折數: {(customer.discountRate * 100).toFixed(0)}%
              </p>
            )}
          </div>

          {/* 產品選擇 */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>
                類別 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={category}
                onValueChange={setCategory}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="選擇類別" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>
                地區 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={area}
                onValueChange={setArea}
                disabled={loading || !category}
              >
                <SelectTrigger>
                  <SelectValue placeholder="選擇地區" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>
                天數 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={days?.toString() || ''}
                onValueChange={(value) => setDays(parseInt(value))}
                disabled={loading || !area}
              >
                <SelectTrigger>
                  <SelectValue placeholder="選擇天數" />
                </SelectTrigger>
                <SelectContent>
                  {daysOptions.map((d) => (
                    <SelectItem key={d} value={d.toString()}>
                      {d} 天
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 產品價格顯示 */}
          {category && area && days && (
            <div className="rounded-md border p-4 bg-muted/50">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">單價</Label>
                  <p className="text-lg font-semibold">
                    ${unitPrice.toLocaleString()}
                  </p>
                </div>
                {isAdmin && (
                  <div>
                    <Label className="text-muted-foreground">成本</Label>
                    <p className="text-lg font-semibold">
                      ${unitCost.toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 人數和折扣 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="headcount">
                人數 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="headcount"
                type="number"
                min="1"
                value={headcount}
                onChange={(e) => setHeadcount(parseInt(e.target.value) || 1)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cashDiscount">現金折扣</Label>
              <Input
                id="cashDiscount"
                type="number"
                min="0"
                step="0.01"
                value={cashDiscount}
                onChange={(e) =>
                  setCashDiscount(parseFloat(e.target.value) || 0)
                }
                disabled={loading}
              />
            </div>
          </div>

          {/* 計算結果 */}
          <div className="rounded-md border p-4 bg-muted/50">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-muted-foreground">應收金額</Label>
                <p className="text-2xl font-bold text-primary">
                  ${receivableAmount.toLocaleString()}
                </p>
              </div>
              {isAdmin && (
                <>
                  <div>
                    <Label className="text-muted-foreground">成本總額</Label>
                    <p className="text-2xl font-bold">
                      ${(unitCost * headcount).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">利潤</Label>
                    <p
                      className={`text-2xl font-bold ${
                        profit >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      ${profit.toLocaleString()}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 備註 */}
          <div className="space-y-2">
            <Label htmlFor="note">備註</Label>
            <Input
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={loading}
              placeholder="選填"
            />
          </div>

          {/* 錯誤和成功訊息 */}
          {error && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded">
              {error}
            </div>
          )}
          {success && (
            <div className="text-sm text-green-500 bg-green-50 p-3 rounded">
              訂單建立成功！
            </div>
          )}

          {/* 提交按鈕 */}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                處理中...
              </>
            ) : (
              '建立訂單'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
