'use client'

import * as React from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { getAllCustomers } from '@/app/actions/daily-orders'

interface Customer {
  id: number
  code: string
  companyName: string | null
  contactPerson: string | null
  discountRate: number
}

interface CustomerComboboxProps {
  value?: Customer | null
  onSelect: (customer: Customer | null) => void
}

export function CustomerCombobox({
  value,
  onSelect,
}: CustomerComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadCustomers() {
      try {
        const data = await getAllCustomers()
        setCustomers(data)
      } catch (error) {
        console.error('加载客户失败:', error)
      } finally {
        setLoading(false)
      }
    }
    loadCustomers()
  }, [])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value
            ? `${value.code} - ${value.companyName || value.contactPerson || ''}`
            : '選擇客戶...'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="搜尋客戶..." />
          <CommandList>
            <CommandEmpty>
              {loading ? '載入中...' : '找不到客戶'}
            </CommandEmpty>
            <CommandGroup>
              {customers.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={`${customer.code} ${customer.companyName || ''} ${customer.contactPerson || ''}`}
                  onSelect={() => {
                    onSelect(customer)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value?.id === customer.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {customer.code} - {customer.companyName || customer.contactPerson || ''}
                    </span>
                    {customer.companyName && customer.contactPerson && (
                      <span className="text-xs text-muted-foreground">
                        {customer.contactPerson}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

