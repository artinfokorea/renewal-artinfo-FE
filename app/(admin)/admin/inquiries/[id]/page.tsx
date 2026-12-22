import React from "react"
import AdminShell from "@/components/admin/AdminShell"
import InquiryDetail from "@/components/admin/InquiryDetail"

const AdminInquiryPage = ({ params }: { params: { id: string } }) => (
  <AdminShell>
    <InquiryDetail id={Number(params.id)} />
  </AdminShell>
)

export default AdminInquiryPage
