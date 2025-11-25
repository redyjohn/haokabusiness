import { CustomersList } from '@/components/customers/customers-list'

export default function CustomersPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">客戶管理</h1>
        <p className="text-muted-foreground mt-2">
          管理客戶資料，包括聯絡資訊和折扣設定
        </p>
      </div>
      <CustomersList />
    </div>
  )
}
