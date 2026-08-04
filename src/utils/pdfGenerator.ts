import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction, Category, MonthSummary } from '../types';
import { formatCurrency, formatDateBR, formatMonthYear } from './formatters';

export function generateMonthlyPDFReport(
  transactions: Transaction[],
  categories: Category[],
  summary: MonthSummary,
  monthKey: string
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const categoryMap = new Map<string, string>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat.name));

  const monthLabel = formatMonthYear(monthKey);
  const primaryColor = [37, 99, 235]; // #2563eb (Blue 600)
  const darkTextColor = [30, 41, 59]; // #1e293b (Slate 800)

  // Header Banner
  doc.setFillColor(37, 99, 235); // Blue background
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Finanza • Controle Financeiro', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Relatório Consolidado - ${monthLabel}`, 14, 22);

  const todayStr = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  doc.text(`Emitido em: ${todayStr}`, 145, 22);

  // Summary Metrics Cards Section
  let currentY = 36;

  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Resumo Financeiro do Mês', 14, currentY);

  currentY += 5;

  // Draw 4 Metric Box Containers
  const cardWidth = 43;
  const cardHeight = 20;
  const gap = 4;
  const startX = 14;

  const cardsData = [
    { label: 'Total Receitas', value: formatCurrency(summary.totalIncome), color: [16, 185, 129] }, // Green
    { label: 'Total Despesas', value: formatCurrency(summary.totalExpenses), color: [239, 68, 68] }, // Red
    { label: 'Saldo Líquido', value: formatCurrency(summary.netBalance), color: summary.netBalance >= 0 ? [16, 185, 129] : [239, 68, 68] },
    { label: 'Pendente A Pagar', value: formatCurrency(summary.pendingExpenses), color: [245, 158, 11] } // Orange
  ];

  cardsData.forEach((card, idx) => {
    const x = startX + idx * (cardWidth + gap);
    
    // Background
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, currentY, cardWidth, cardHeight, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, currentY, cardWidth, cardHeight, 2, 2, 'D');

    // Label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label, x + 4, currentY + 6);

    // Value
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(card.color[0], card.color[1], card.color[2]);
    doc.text(card.value, x + 4, currentY + 14);
  });

  currentY += cardHeight + 10;

  // Transactions Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text('Detalhamento de Lançamentos', 14, currentY);

  currentY += 4;

  const tableRows = transactions.map((t) => {
    const catName = categoryMap.get(t.category) || t.category || 'Outros';
    const typeLabel = t.type === 'income' ? 'Receita' : 'Despesa';
    const statusLabel = t.status === 'paid' ? (t.type === 'income' ? 'Recebido' : 'Pago') : 'Pendente';
    const instLabel = t.isInstallment && t.currentInstallment ? `${t.currentInstallment}/${t.totalInstallments}` : '-';

    return [
      formatDateBR(t.date),
      t.description,
      catName,
      typeLabel,
      instLabel,
      statusLabel,
      formatCurrency(t.amount)
    ];
  });

  autoTable(doc, {
    startY: currentY,
    head: [['Data', 'Descrição', 'Categoria', 'Tipo', 'Parc.', 'Status', 'Valor']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 22 }, // Data
      1: { cellWidth: 58 }, // Descrição
      2: { cellWidth: 35 }, // Categoria
      3: { cellWidth: 20 }, // Tipo
      4: { cellWidth: 15, halign: 'center' }, // Parc.
      5: { cellWidth: 20, halign: 'center' }, // Status
      6: { cellWidth: 22, halign: 'right' }, // Valor
    },
    didParseCell: (data) => {
      // Highlight row colors based on income/expense
      if (data.section === 'body') {
        const rowType = data.row.raw[3];
        if (rowType === 'Receita' && data.column.index === 6) {
          data.cell.styles.textColor = [16, 185, 129];
        } else if (rowType === 'Despesa' && data.column.index === 6) {
          data.cell.styles.textColor = [239, 68, 68];
        }
      }
    },
    margin: { left: 14, right: 14 },
  });

  // Footer note on last page
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Finanza SaaS • Página ${i} de ${pageCount}`,
      105,
      287,
      { align: 'center' }
    );
  }

  doc.save(`Relatorio_Financeiro_${monthKey}.pdf`);
}
