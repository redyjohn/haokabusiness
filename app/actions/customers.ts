'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { UserRole } from '@prisma/client'

// 获取当前用户（这里需要根据您的认证系统实现）
// 暂时使用模拟函数，您需要替换为实际的认证逻辑
async function getCurrentUser() {
  // TODO: 从 session 或 token 获取当前用户
  // 示例：从 Supabase Auth 获取
  // const { data: { user } } = await supabase.auth.getUser()
  // return await prisma.user.findUnique({ where: { authId: user.id } })
  
  // 临时返回 ADMIN 用于测试
  return {
    id: '1',
    role: 'ADMIN' as UserRole,
  }
}

// 获取客户列表（带搜索）
export async function getCustomers(search?: string) {
  const where = search
    ? {
        OR: [
          { companyName: { contains: search, mode: 'insensitive' as const } },
          { contactPerson: { contains: search, mode: 'insensitive' as const } },
          { phone1: { contains: search, mode: 'insensitive' as const } },
          { phone2: { contains: search, mode: 'insensitive' as const } },
          { tel: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {}

  return await prisma.customer.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })
}

// 获取单个客户
export async function getCustomer(id: number) {
  return await prisma.customer.findUnique({
    where: { id },
  })
}

// 创建客户
export async function createCustomer(data: {
  code: string
  discountRate?: number
  contactPerson?: string
  companyName?: string
  phone1?: string
  phone2?: string
  tel?: string
  fax?: string
  address?: string
  note?: string
}) {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以创建客户')
  }

  const customer = await prisma.customer.create({
    data: {
      code: data.code,
      discountRate: data.discountRate ?? 1.0,
      contactPerson: data.contactPerson,
      companyName: data.companyName,
      phone1: data.phone1,
      phone2: data.phone2,
      tel: data.tel,
      fax: data.fax,
      address: data.address,
      note: data.note,
    },
  })

  revalidatePath('/customers')
  return customer
}

// 更新客户
export async function updateCustomer(
  id: number,
  data: {
    code?: string
    discountRate?: number
    contactPerson?: string
    companyName?: string
    phone1?: string
    phone2?: string
    tel?: string
    fax?: string
    address?: string
    note?: string
  }
) {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以更新客户')
  }

  const customer = await prisma.customer.update({
    where: { id },
    data,
  })

  revalidatePath('/customers')
  return customer
}

// 删除客户
export async function deleteCustomer(id: number) {
  const user = await getCurrentUser()
  
  if (user?.role !== 'ADMIN') {
    throw new Error('权限不足：只有管理员可以删除客户')
  }

  await prisma.customer.delete({
    where: { id },
  })

  revalidatePath('/customers')
}

// 检查用户权限
export async function checkUserPermission() {
  const user = await getCurrentUser()
  return {
    isAdmin: user?.role === 'ADMIN',
    isUser: user?.role === 'USER',
    user,
  }
}

