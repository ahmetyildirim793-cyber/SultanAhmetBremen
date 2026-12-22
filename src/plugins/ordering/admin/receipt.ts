/**
 * Prints an 80 mm kitchen/delivery receipt through the browser print dialog
 * (works with any thermal printer installed on the tablet/PC).
 */
import { FULFILLMENT_LABELS } from '../labels'
import type { BoardOrder } from './OrdersBoard'

type Fmt = { money: (n?: number) => string; time: (iso?: string | null) => string }

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export function printReceipt(o: BoardOrder, fmt: Fmt, _state?: unknown) {
  const w = window.open('', '_blank', 'width=380,height=640')
  if (!w) return
  const a = o.fulfillment === 'delivery' && o.deliveryAddress?.street ? o.deliveryAddress : null
  const items = o.items
    .map(
      (i) => `<tr><td class="q">${i.quantity}×</td><td>${esc(i.name)}${
        i.variant || i.choice ? `<div class="s">${esc([i.variant, i.choice].filter(Boolean).join(' · '))}</div>` : ''
      }${i.note ? `<div class="n">» ${esc(i.note)}</div>` : ''}</td><td class="r">${fmt.money(i.lineTotal)}</td></tr>`,
    )
    .join('')
  const when = o.estimatedReadyAt
    ? `Fertig: ${fmt.time(o.estimatedReadyAt)}`
    : o.requestedFor
      ? `Wunschzeit: ${fmt.time(o.requestedFor)}`
      : 'Sofort'
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Bon ${esc(o.orderNumber)}</title>
<style>
@page{size:80mm auto;margin:3mm}
body{font:13px/1.35 ui-monospace,Menlo,Consolas,monospace;width:74mm;margin:0;color:#000}
h1{font-size:30px;margin:0;text-align:center}
.c{text-align:center}.big{font-size:17px;font-weight:bold}
hr{border:0;border-top:1px dashed #000;margin:6px 0}
table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:2px 0}
.q{width:28px;font-weight:bold;font-size:15px}.r{text-align:right;white-space:nowrap}
.s{font-size:12px}.n{font-weight:bold}
.tot td{font-size:16px;font-weight:bold;padding-top:4px}
</style></head><body>
<h1>#${esc((o.orderNumber || '').split('-').pop())}</h1>
<div class="c big">${esc(FULFILLMENT_LABELS[o.fulfillment].toUpperCase())} · ${esc(when)}</div>
<div class="c">${new Date(o.createdAt).toLocaleString('de-DE')}</div><hr>
<div class="big">${esc(o.customerName)}</div><div>Tel. ${esc(o.customerPhone)}</div>
${a ? `<div class="big">${esc(a.street)}</div><div>${esc(a.zip)} ${esc(a.city || '')}</div>${a.details ? `<div>${esc(a.details)}</div>` : ''}` : ''}
${o.customerNote ? `<hr><div class="n">Hinweis: ${esc(o.customerNote)}</div>` : ''}
<hr><table>${items}</table><hr>
<table>${o.fulfillment === 'delivery' ? `<tr><td>Liefergebühr</td><td class="r">${fmt.money(o.deliveryFee)}</td></tr>` : ''}
<tr class="tot"><td>BAR ZU ZAHLEN</td><td class="r">${fmt.money(o.total)}</td></tr></table>
<hr><div class="c">Best.-Nr. ${esc(o.orderNumber)}</div>
<script>window.onload=function(){window.print();setTimeout(function(){window.close()},300)}</script>
</body></html>`)
  w.document.close()
}
