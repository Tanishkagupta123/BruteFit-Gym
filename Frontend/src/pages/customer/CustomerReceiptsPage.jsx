import { Download, Eye, Printer, Receipt } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency, formatShortDate } from '../../utils/formatters'

export default function CustomerReceiptsPage() {
  const { customerPayments, memberProfile, pushToast } = useAppContext()
  const [searchParams] = useSearchParams()
  const initialRef = searchParams.get('ref')
  const [activeReceipt, setActiveReceipt] = useState(
    () => customerPayments.find((p) => p.receiptNo === initialRef) || null,
  )

  const paidReceipts = customerPayments.filter((p) => p.status === 'PAID')

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            GST TAX INVOICES
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
            MY RECEIPTS
          </h1>
        </div>
        <span className="border-2 border-[#050505] bg-[#050505] px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
          {paidReceipts.length} ISSUED RECEIPTS
        </span>
      </div>

      {/* Receipt Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {paidReceipts.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div>
              <div className="flex items-center justify-between border-b-2 border-[#050505] pb-3">
                <span className="inline-flex items-center gap-1.5 font-condensed text-sm font-bold uppercase">
                  <Receipt className="h-4 w-4" />
                  <span>{item.receiptNo}</span>
                </span>
                <StatusBadge status={item.status} />
              </div>

              <h2 className="mt-4 font-display text-2xl uppercase leading-tight">
                {item.planName}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#292929]">
                Issued {formatShortDate(item.date)} • {item.method}
              </p>

              <div className="mt-4 flex items-baseline justify-between border-t-2 border-[#D6D6D2] pt-3">
                <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
                  TOTAL INCL. 18% GST
                </span>
                <span className="font-display text-3xl uppercase">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <BruteButton
                variant="black"
                size="sm"
                className="flex-1"
                onClick={() => setActiveReceipt(item)}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>VIEW INVOICE</span>
              </BruteButton>
              <BruteButton
                variant="lime"
                size="sm"
                onClick={() => pushToast(`DOWNLOADED ${item.receiptNo}.PDF`)}
              >
                <Download className="h-3.5 w-3.5" />
                <span>PDF</span>
              </BruteButton>
            </div>
          </div>
        ))}
      </div>

      {/* Printable Invoice Modal */}
      <BruteModal
        isOpen={Boolean(activeReceipt)}
        title={activeReceipt ? `TAX INVOICE: ${activeReceipt.receiptNo}` : ''}
        subtitle={activeReceipt ? `TXN REF: ${activeReceipt.transactionRef}` : ''}
        onClose={() => setActiveReceipt(null)}
      >
        {activeReceipt && (
          <div className="space-y-4">
            <div className="border-2 border-[#050505] bg-[#FFFFFF] p-5 text-sm">
              <div className="flex items-start justify-between border-b-2 border-[#050505] pb-3">
                <div>
                  <div className="font-display text-2xl uppercase">BRUTE|FIT IRON WAREHOUSE</div>
                  <div className="text-xs font-semibold text-[#292929]">
                    GSTIN: 07AABCB9412Q1Z5 • CONNAUGHT PLACE, NEW DELHI
                  </div>
                </div>
                <StatusBadge status={activeReceipt.status} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="font-condensed font-bold uppercase text-[#292929]">BILLED TO</div>
                  <div className="font-bold uppercase">{memberProfile.fullName}</div>
                  <div>ID: {memberProfile.memberId}</div>
                  <div>{memberProfile.email}</div>
                </div>
                <div className="text-right">
                  <div className="font-condensed font-bold uppercase text-[#292929]">INVOICE DATE</div>
                  <div className="font-bold">{formatShortDate(activeReceipt.date)}</div>
                  <div>Method: {activeReceipt.method}</div>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t-2 border-[#050505] pt-3 text-xs">
                <div className="flex justify-between font-bold uppercase">
                  <span>{activeReceipt.planName}</span>
                  <span>{formatCurrency(activeReceipt.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#292929]">
                  <span>CGST (9%) + SGST (9%)</span>
                  <span>{formatCurrency(activeReceipt.gstAmount)}</span>
                </div>
                <div className="flex justify-between border-t-2 border-[#050505] pt-2 font-display text-2xl uppercase">
                  <span>GRAND TOTAL</span>
                  <span>{formatCurrency(activeReceipt.amount)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-3">
              <BruteButton variant="outlineDark" onClick={() => setActiveReceipt(null)}>
                CLOSE
              </BruteButton>
              <BruteButton variant="black" onClick={handlePrint}>
                <Printer className="h-4 w-4" />
                <span>PRINT</span>
              </BruteButton>
              <BruteButton
                variant="lime"
                onClick={() => pushToast(`DOWNLOADED ${activeReceipt.receiptNo}.PDF`)}
              >
                <Download className="h-4 w-4" />
                <span>DOWNLOAD PDF</span>
              </BruteButton>
            </div>
          </div>
        )}
      </BruteModal>
    </div>
  )
}
