const db = require('../config/database');
const PDFDocument = require('pdfkit');
const moment = require('moment');

// GET semua transaksi (tidak di-group)
exports.getLaporan = async (req, res) => {
    const { start_date, end_date } = req.query;
    
    let query = `
        SELECT 
            p.id_penjualan,
            p.created_at as tanggal,
            p.total_item,
            p.total_harga,
            p.bayar,
            (p.bayar - p.total_harga) as kembalian
        FROM penjualan p
        WHERE 1=1
    `;
    let params = [];
    
    if (start_date && end_date) {
        query += ` AND DATE(p.created_at) BETWEEN ? AND ?`;
        params.push(start_date, end_date);
    }
    
    query += ` ORDER BY p.created_at DESC`;
    
    const [laporan] = await db.execute(query, params);
    
    // Hitung total keseluruhan
    let totalQuery = `
        SELECT 
            SUM(p.total_harga) as grand_total,
            SUM(p.total_item) as grand_item,
            COUNT(*) as grand_transaksi
        FROM penjualan p
        WHERE 1=1
    `;
    
    if (start_date && end_date) {
        totalQuery += ` AND DATE(p.created_at) BETWEEN ? AND ?`;
    }
    
    const [total] = await db.execute(totalQuery, params);
    
    res.json({
        laporan: laporan,
        summary: {
            grand_total: total[0]?.grand_total || 0,
            grand_item: total[0]?.grand_item || 0,
            grand_transaksi: total[0]?.grand_transaksi || 0
        }
    });
};

// Export PDF
exports.exportPDF = async (req, res) => {
    const { start_date, end_date } = req.query;
    
    let query = `
        SELECT 
            p.id_penjualan,
            p.created_at as tanggal,
            p.total_item,
            p.total_harga,
            p.bayar,
            (p.bayar - p.total_harga) as kembalian
        FROM penjualan p
        WHERE 1=1
    `;
    let params = [];
    
    if (start_date && end_date) {
        query += ` AND DATE(p.created_at) BETWEEN ? AND ?`;
        params.push(start_date, end_date);
    }
    
    query += ` ORDER BY p.created_at DESC`;
    
    const [transaksi] = await db.execute(query, params);
    
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=laporan_${moment().format('YYYYMMDD')}.pdf`);
    
    doc.pipe(res);
    
    doc.fontSize(18).text('LAPORAN PENJUALAN', { align: 'center' });
    doc.fontSize(12).text(`Periode: ${start_date || 'Semua'} - ${end_date || 'Semua'}`, { align: 'center' });
    doc.moveDown();
    doc.text(`Tanggal Cetak: ${moment().format('DD/MM/YYYY HH:mm:ss')}`, { align: 'right' });
    doc.moveDown(2);
    
    // Header tabel
    doc.fontSize(10);
    doc.text('No', 40, doc.y);
    doc.text('ID', 80, doc.y);
    doc.text('Tanggal', 130, doc.y);
    doc.text('Item', 230, doc.y);
    doc.text('Total Harga', 290, doc.y);
    doc.text('Bayar', 380, doc.y);
    doc.text('Kembali', 450, doc.y);
    
    let y = doc.y + 20;
    let no = 1;
    let grandTotal = 0;
    
    for (const t of transaksi) {
        if (y > 700) {
            doc.addPage();
            y = 50;
        }
        
        doc.text(no++, 40, y);
        doc.text(t.id_penjualan.toString(), 80, y);
        doc.text(moment(t.tanggal).format('DD/MM/YYYY HH:mm'), 130, y);
        doc.text(t.total_item.toString(), 230, y);
        doc.text(`Rp ${(t.total_harga || 0).toLocaleString()}`, 290, y);
        doc.text(`Rp ${(t.bayar || 0).toLocaleString()}`, 380, y);
        doc.text(`Rp ${(t.kembalian || 0).toLocaleString()}`, 450, y);
        
        grandTotal += (t.total_harga || 0);
        y += 25;
    }
    
    doc.moveDown();
    doc.fontSize(12).text(`Total Keseluruhan: Rp ${grandTotal.toLocaleString()}`, { align: 'right' });
    
    doc.end();
};