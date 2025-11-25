'use server'

import { prisma } from '@/lib/prisma'
import { UserRole } from '@prisma/client'

// 获取当前用户（需要替换为实际认证逻辑）
async function getCurrentUser() {
  // TODO: 从 session 或 token 获取当前用户
  return {
    id: '1',
    role: 'ADMIN' as UserRole,
  }
}

// 导出客户数据为 Excel
export async function exportCustomersToExcel() {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以导出数据')
  }

  const customers = await prisma.customer.findMany({
    orderBy: { code: 'asc' },
  })

  // 转换为 CSV 格式（Excel 可以打开 CSV）
  const headers = [
    '客編',
    '折數',
    '聯絡人',
    '公司名稱',
    '行動電話1',
    '行動電話2',
    '市話',
    '傳真',
    '地址',
    '備註',
    '建立時間',
  ]

  const rows = customers.map((customer) => [
    customer.code,
    customer.discountRate.toString(),
    customer.contactPerson || '',
    customer.companyName || '',
    customer.phone1 || '',
    customer.phone2 || '',
    customer.tel || '',
    customer.fax || '',
    customer.address || '',
    customer.note || '',
    customer.createdAt.toLocaleString('zh-TW'),
  ])

  // 处理 CSV 格式（处理包含逗号的值）
  const escapeCSV = (value: string) => {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`
    }
    return value
  }

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) => row.map((cell) => escapeCSV(String(cell))).join(',')),
  ].join('\n')

  // 添加 BOM 以支持中文
  const BOM = '\uFEFF'
  return BOM + csvContent
}

