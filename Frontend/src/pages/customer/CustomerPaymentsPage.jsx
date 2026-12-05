import { CreditCard, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import BruteButton from '../../components/common/BruteButton'
import StatusBadge from '../../components/common/StatusBadge'
import BruteTable from '../../components/tables/BruteTable'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency, formatShortDate } from '../../utils/formatters'

export default function CustomerPaymentsPage() {
  const { customerPayments } = useAppContext()

  const paidRows = customerPayments.filter((p) => p.status === 'PAID')
  const totalPaid = paidRows.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
  const pendingCount = customerPayments.filter((p) => p.status === 'PENDING').length

  const columns = [
    {
      key: 'id',
      header: 'PAYMENT ID',
      render: (row) => (
        <span className="font-condensed text-sm font-bold uppercase text-[#050505]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'DATE',
      render: (row) => <span className="text-xs font-semibold">{formatShortDate(row.date)}</span>,
    },
    {
      key: 'planName',
      header: 'PLAN / ITEM',
      render: (row) => <span className="font-condensed font-bold uppercase">{row.planName}</span>,
    },
    {
      key: 'method',
      header: 'METHOD',
      render: (row) => <span className="text-xs font-semibold text-[#292929]">{row.method}</span>,
    },
    {
      key: 'amount',
      header: 'AMOUNT',
      render: (row) => (
        <span className="font-display text-xl uppercase">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'INVOICE',
      render: (row) => (
        <Link
          to={`/customer/receipts?ref=${row.receiptNo}`}
          className="inline-flex items-center gap-1 border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-1 font-condensed text-xs font-bold uppercase hover:bg-[#050505] hover:text-[#B6FF00]"
        >
          <FileText className="h-3.5 w-3.5" />
          <span>{row.receiptNo}</span>
        </Link>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            TRANSACTIONS &amp; BILLING HISTORY
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
            PAYMENT HISTORY
          </h1>
        </div>
        <BruteButton to="/customer/renew" variant="lime" angled>
          <CreditCard className="h-4 w-4" />
          <span>MAKE A PAYMENT</span>
        </BruteButton>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="border-4 border-[#050505] bg-[#050505] p-5 text-[#FFFFFF] shadow-[5px_5px_0_#B6FF00]">
          <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
            LIFETIME SPEND
          </div>
          <div className="mt-2 font-display text-4xl uppercase">{formatCurrency(totalPaid)}</div>
        </div>

        <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
          <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
            SUCCESSFUL PAYMENTS
          </div>
          <div className="mt-2 font-display text-4xl uppercase">{paidRows.length}</div>
        </div>

        <div className="border-4 border-[#050505] bg-[#B6FF00] p-5 text-[#050505] shadow-[5px_5px_0_#050505]">
          <div className="font-condensed text-xs font-bold uppercase tracking-widest">
            PENDING SETTLEMENTS
          </div>
          <div className="mt-2 font-display text-4xl uppercase">{pendingCount}</div>
        </div>
      </div>

      <BruteTable
        columns={columns}
        rows={customerPayments}
        searchPlaceholder="Search by payment ID, plan, receipt..."
        searchKeys={['id', 'receiptNo', 'planName', 'method', 'transactionRef']}
        filterOptions={['PAID', 'PENDING']}
        filterKey="status"
      />
    </div>
  )
}
