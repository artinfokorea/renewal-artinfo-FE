import React, { Suspense } from "react"
import AdminShell from "@/components/admin/AdminShell"
import InquiryList from "@/components/admin/InquiryList"

/** useSearchParams 는 Suspense 안에서만 정적 빌드가 된다 */
const AdminInquiriesPage = () => (
  <AdminShell>
    <Suspense fallback={<div className="h-[320px] animate-pulse rounded-xl bg-[#F7F8FA]" />}>
      <InquiryList />
    </Suspense>
  </AdminShell>
)

export default AdminInquiriesPage
