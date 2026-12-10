import PDFDocument from 'pdfkit';
import { Response } from 'express';

export function streamPaymentReceiptPdf(
  res: Response,
  data: {
    instituteName: string;
    instituteAddress: string;
    institutePhone: string;
    instituteEmail: string;
    receiptNumber: string;
    paymentDate: Date;
    studentName: string;
    enrollmentId: string;
    courseName: string;
    paymentMode: string;
    transactionRef: string;
    amountPaid: number;
    totalPayable: number;
    totalPaidToDate: number;
    remainingBalance: number;
  }
) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="receipt-${data.receiptNumber}.pdf"`);
  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 105).fill('#0f2547');
  doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold').text(data.instituteName, 50, 30);
  doc.fontSize(10).font('Helvetica').fillColor('#cbd5e1').text(data.instituteAddress, 50, 58);
  doc.text(`Phone: ${data.institutePhone}  |  Email: ${data.instituteEmail}`, 50, 74);

  // Orange accent bar
  doc.rect(0, 105, doc.page.width, 5).fill('#f97316');

  // Receipt Title
  doc.fillColor('#0f2547').fontSize(18).font('Helvetica-Bold').text('OFFICIAL FEE PAYMENT RECEIPT', 50, 132);
  doc.fontSize(10).font('Helvetica').fillColor('#475569');
  doc.text(`Receipt No: ${data.receiptNumber}`, 50, 162);
  doc.text(`Date: ${new Date(data.paymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, 360, 162);

  // Divider
  doc.moveTo(50, 185).lineTo(545, 185).strokeColor('#cbd5e1').stroke();

  // Student Details
  doc.fillColor('#0f2547').fontSize(12).font('Helvetica-Bold').text('Student Information', 50, 200);
  doc.fontSize(10).font('Helvetica').fillColor('#1e293b');
  doc.text(`Student Name: ${data.studentName}`, 50, 222);
  doc.text(`Enrollment ID: ${data.enrollmentId}`, 50, 240);
  doc.text(`Course: ${data.courseName}`, 50, 258);
  doc.text(`Payment Mode: ${data.paymentMode}`, 340, 222);
  doc.text(`Transaction Ref: ${data.transactionRef || 'N/A'}`, 340, 240);

  // Summary Table
  const top = 300;
  doc.rect(50, top, 495, 28).fill('#0f2547');
  doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');
  doc.text('Description', 65, top + 9);
  doc.text('Amount (INR)', 430, top + 9);

  const rows = [
    ['Total Course Fee Payable', `INR ${data.totalPayable.toLocaleString('en-IN')}`],
    ['Amount Paid (This Receipt)', `INR ${data.amountPaid.toLocaleString('en-IN')}`],
    ['Total Paid To Date', `INR ${data.totalPaidToDate.toLocaleString('en-IN')}`],
    ['Remaining Balance', `INR ${data.remainingBalance.toLocaleString('en-IN')}`],
  ];

  rows.forEach((row, idx) => {
    const y = top + 28 + idx * 28;
    doc.rect(50, y, 495, 28).fill(idx % 2 === 0 ? '#f8fafc' : '#ffffff');
    doc.rect(50, y, 495, 28).strokeColor('#e2e8f0').stroke();
    doc.fillColor('#1e293b').font(idx === 1 || idx === 3 ? 'Helvetica-Bold' : 'Helvetica').fontSize(10);
    doc.text(row[0], 65, y + 9);
    doc.text(row[1], 430, y + 9);
  });

  doc.fillColor('#64748b').fontSize(9).font('Helvetica').text(
    'This is a computer-generated receipt and does not require a physical signature.',
    50,
    470,
    { align: 'center', width: 495 }
  );

  doc.end();
}

export function streamCertificatePdf(
  res: Response,
  data: {
    instituteName: string;
    certificateNumber: string;
    studentName: string;
    courseName: string;
    completionDate: Date;
    issueDate: Date;
    grade: string;
    title: string;
    subtitle: string;
    signatoryName: string;
    signatoryTitle: string;
    accentColor: string;
  }
) {
  const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="certificate-${data.certificateNumber}.pdf"`);
  doc.pipe(res);

  const w = doc.page.width;
  const h = doc.page.height;

  // Outer Navy Frame
  doc.rect(20, 20, w - 40, h - 40).lineWidth(8).strokeColor('#0f2547').stroke();
  // Inner Accent Frame
  doc.rect(34, 34, w - 68, h - 68).lineWidth(2).strokeColor(data.accentColor || '#f97316').stroke();

  // Header
  doc.fillColor('#0f2547').fontSize(16).font('Helvetica-Bold').text(data.instituteName.toUpperCase(), 0, 68, { align: 'center' });
  doc.fillColor(data.accentColor || '#f97316').fontSize(32).font('Helvetica-Bold').text(data.title.toUpperCase(), 0, 108, { align: 'center' });
  doc.fillColor('#475569').fontSize(13).font('Helvetica').text(data.subtitle, 0, 165, { align: 'center' });

  // Student Name
  doc.fillColor('#0f2547').fontSize(30).font('Helvetica-Bold').text(data.studentName, 0, 202, { align: 'center' });
  doc.moveTo(220, 244).lineTo(w - 220, 244).lineWidth(1.5).strokeColor('#cbd5e1').stroke();

  // Course Description
  doc.fillColor('#334155').fontSize(13).font('Helvetica').text(
    'has successfully completed the professional training program in',
    0,
    265,
    { align: 'center' }
  );
  doc.fillColor('#0f2547').fontSize(22).font('Helvetica-Bold').text(data.courseName, 0, 294, { align: 'center' });

  doc.fillColor('#475569').fontSize(12).font('Helvetica').text(
    `Grade Achieved: ${data.grade}   |   Completed On: ${new Date(data.completionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`,
    0,
    338,
    { align: 'center' }
  );

  // Footer meta & signature
  doc.fillColor('#0f2547').fontSize(10).font('Helvetica-Bold').text(`Certificate No: ${data.certificateNumber}`, 70, h - 115);
  doc.font('Helvetica').fillColor('#475569').text(
    `Issued: ${new Date(data.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
    70,
    h - 98
  );

  doc.moveTo(w - 260, h - 118).lineTo(w - 70, h - 118).lineWidth(1).strokeColor('#0f2547').stroke();
  doc.fillColor('#0f2547').fontSize(12).font('Helvetica-Bold').text(data.signatoryName, w - 260, h - 110, { width: 190, align: 'center' });
  doc.fillColor('#475569').fontSize(10).font('Helvetica').text(data.signatoryTitle, w - 260, h - 94, { width: 190, align: 'center' });

  doc.end();
}
