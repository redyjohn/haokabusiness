import { DailyOrderForm } from '@/components/reports/daily-order-form'

export default function ReportsPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">日報表</h1>
        <p className="text-muted-foreground mt-2">
          輸入每日訂單資料，系統會自動計算應收金額和利潤
        </p>
      </div>
      <div className="max-w-4xl">
        <DailyOrderForm />
      </div>
    </div>
  )
}
