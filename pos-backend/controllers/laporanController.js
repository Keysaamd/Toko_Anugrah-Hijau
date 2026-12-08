const db = require('../config/database');
const PDFDocument = require('pdfkit');
const moment = require('moment');

// ========== LAPORAN GABUNGAN (PENDAPATAN + PEMBELIAN + PENGELUARAN) ==========
exports.getLaporanGabungan = async (req, res) => {
    const { start_date, end_date } = req.query;
    
    console.log('📊 Query params:', req.query);
    
    try {
        let params = [];
        let dateFilter = '';
        
        // 🔥 PERBAIKI FILTER TANGGAL
        if (start_date && end_date) {
            dateFilter = ` AND DATE(created_at) BETWEEN ? AND ?`;
            // Parameter diulang 3 kali (untuk 3 UNION)
            params.push(start_date, end_date, start_date, end_date, start_date, end_date);
            console.log('📊 Filter tanggal:', start_date, 's/d', end_date);
        }
        
        const query = `
            SELECT 
                tanggal,
                jenis,
                keterangan,
                pemasukan,
                pengeluaran,
                id_referensi,
                @saldo := @saldo + (pemasukan - pengeluaran) as saldo
            FROM (
                -- PENJUALAN (Pemasukan)
                SELECT 
                    DATE(created_at) as tanggal,
                    'Penjualan' as jenis,
                    CONCAT('Penjualan #', id_penjualan) as keterangan,
                    total_harga as pemasukan,
                    0 as pengeluaran,
                    id_penjualan as id_referensi,
                    created_at as urutan
                FROM penjualan
                WHERE 1=1 ${dateFilter}
                
                UNION ALL
                
                -- PEMBELIAN (Pengeluaran - HPP)
                SELECT 
                    DATE(created_at) as tanggal,
                    'Pembelian' as jenis,
                    CONCAT('Pembelian #', id_pembelian, ' - ', (SELECT nama FROM supplier WHERE id_supplier = pembelian.id_supplier)) as keterangan,
                    0 as pemasukan,
                    total_harga as pengeluaran,
                    id_pembelian as id_referensi,
                    created_at as urutan
                FROM pembelian
                WHERE 1=1 ${dateFilter}
                
                UNION ALL
                
                -- PENGELUARAN OPERASIONAL (Pengeluaran)
                SELECT 
                    DATE(created_at) as tanggal,
                    'Pengeluaran' as jenis,
                    deskripsi as keterangan,
                    0 as pemasukan,
                    nominal as pengeluaran,
                    id_pengeluaran as id_referensi,
                    created_at as urutan
                FROM pengeluaran
                WHERE 1=1 ${dateFilter}
            ) as transaksi
            CROSS JOIN (SELECT @saldo := 0) as init
            ORDER BY urutan ASC
        `;
        
        console.log('📊 Query:', query);
        console.log('📊 Params:', params);
        
        const [laporan] = await db.execute(query, params);
        console.log('📊 Jumlah data:', laporan.length);
        
        let totalPemasukan = 0;
        let totalPengeluaran = 0;
        let saldoAkhir = 0;
        
        laporan.forEach(item => {
            totalPemasukan += (item.pemasukan || 0);
            totalPengeluaran += (item.pengeluaran || 0);
            saldoAkhir = item.saldo || 0;
        });
        
        res.json({
            laporan: laporan,
            summary: {
                total_pemasukan: totalPemasukan,
                total_pengeluaran: totalPengeluaran,
                saldo_akhir: saldoAkhir,
                total_transaksi: laporan.length
            }
        });
        
    } catch (error) {
        console.error('❌ Error laporan gabungan:', error);
        res.status(500).json({ message: error.message });
    }
};

// ========== LAPORAN PENJUALAN (LAMA) ==========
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
    
    for (let i = 0; i < laporan.length; i++) {
        const [detail] = await db.execute(`
            SELECT pd.*, pr.nama_produk 
            FROM penjualan_detail pd
            JOIN produk pr ON pd.id_produk = pr.id_produk
            WHERE pd.id_penjualan = ?
        `, [laporan[i].id_penjualan]);
        laporan[i].detail = detail;
    }
    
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

// ========== EXPORT PDF ==========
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
    
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=laporan_${moment().format('YYYYMMDD_HHmmss')}.pdf`);
    
    doc.pipe(res);
    
    // Header
    doc.fontSize(22).font('Helvetica-Bold').text('LAPORAN PENJUALAN', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(14).font('Helvetica-Bold').text('ANUGRAH HIJAU FLORIST & NURSERY', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Jl. Raya Curug, Kota Serang, Banten', { align: 'center' });
    doc.fontSize(10).text('Telp: 08123456789', { align: 'center' });
    doc.moveDown(0.5);
    
    let periodeText = 'PERIODE LAPORAN';
    if (start_date && end_date) {
        periodeText += `: ${moment(start_date).format('DD/MM/YYYY')} - ${moment(end_date).format('DD/MM/YYYY')}`;
    } else {
        periodeText += ': SELURUH DATA';
    }
    
    doc.fontSize(10).font('Helvetica-Bold').text(periodeText, { align: 'center' });
    doc.fontSize(9).font('Helvetica').text(`Tanggal Cetak: ${moment().format('DD/MM/YYYY HH:mm:ss')}`, { align: 'right' });
    doc.moveDown(1.5);
    
    const startY = doc.y;
    const colPositions = [30, 55, 100, 145, 185, 280, 365, 450];
    
    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('No', colPositions[0], startY);
    doc.text('ID', colPositions[1], startY);
    doc.text('Tanggal', colPositions[2], startY);
    doc.text('Jam', colPositions[3], startY);
    doc.text('Item', colPositions[4], startY);
    doc.text('Total Harga', colPositions[5], startY);
    doc.text('Bayar', colPositions[6], startY);
    doc.text('Kembali', colPositions[7], startY);
    
    doc.moveTo(30, doc.y + 5).lineTo(570, doc.y + 5).stroke();
    
    let y = doc.y + 15;
    let no = 1;
    let grandTotal = 0;
    let grandItem = 0;
    
    doc.fontSize(8).font('Helvetica');
    
    for (const t of transaksi) {
        if (y > 750) {
            doc.addPage();
            y = 40;
            doc.fontSize(9).font('Helvetica-Bold');
            doc.text('No', colPositions[0], y);
            doc.text('ID', colPositions[1], y);
            doc.text('Tanggal', colPositions[2], y);
            doc.text('Jam', colPositions[3], y);
            doc.text('Item', colPositions[4], y);
            doc.text('Total Harga', colPositions[5], y);
            doc.text('Bayar', colPositions[6], y);
            doc.text('Kembali', colPositions[7], y);
            doc.moveTo(30, y + 5).lineTo(570, y + 5).stroke();
            y = y + 15;
            doc.fontSize(8).font('Helvetica');
        }
        
        const tanggal = moment(t.tanggal).format('DD/MM/YYYY');
        const jam = moment(t.tanggal).format('HH:mm');
        
        doc.text(no.toString(), colPositions[0], y);
        doc.text(t.id_penjualan.toString(), colPositions[1], y);
        doc.text(tanggal, colPositions[2], y);
        doc.text(jam, colPositions[3], y);
        doc.text(t.total_item.toString(), colPositions[4], y);
        doc.text(`Rp ${(t.total_harga || 0).toLocaleString('id-ID')}`, colPositions[5], y);
        doc.text(`Rp ${(t.bayar || 0).toLocaleString('id-ID')}`, colPositions[6], y);
        doc.text(`Rp ${(t.kembalian || 0).toLocaleString('id-ID')}`, colPositions[7], y);
        
        grandTotal += (t.total_harga || 0);
        grandItem += (t.total_item || 0);
        no++;
        y += 18;
    }
    
    doc.moveTo(30, y).lineTo(570, y).stroke();
    y += 12;
    
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text(`Total Item Terjual: ${grandItem} item`, 40, y);
    doc.text(`Total Pendapatan: Rp ${grandTotal.toLocaleString('id-ID')}`, 350, y);
    
    y += 25;
    doc.fontSize(8).font('Helvetica');
    doc.text('===============================================================================', 40, y, { align: 'center', width: 530 });
    y += 12;
    doc.text('Terima kasih atas kepercayaan Anda kepada Anugrah Hijau Florist & Nursery', 40, y, { align: 'center', width: 530 });
    y += 12;
    doc.text('Laporan ini sah dan dapat dipertanggungjawabkan', 40, y, { align: 'center', width: 530 });
    
    doc.end();
};

// ========== EXPORT PDF GABUNGAN ==========
exports.exportPDFGabungan = async (req, res) => {
    const { start_date, end_date } = req.query;
    
    try {
        let params = [];
        let dateFilter = '';
        
        if (start_date && end_date) {
            dateFilter = ` AND DATE(created_at) BETWEEN ? AND ?`;
            params.push(start_date, end_date, start_date, end_date, start_date, end_date);
        }
        
        const query = `
            SELECT 
                tanggal,
                jenis,
                keterangan,
                pemasukan,
                pengeluaran,
                @saldo := @saldo + (pemasukan - pengeluaran) as saldo
            FROM (
                SELECT 
                    DATE(created_at) as tanggal,
                    'Penjualan' as jenis,
                    CONCAT('Penjualan #', id_penjualan) as keterangan,
                    total_harga as pemasukan,
                    0 as pengeluaran,
                    created_at as urutan
                FROM penjualan
                WHERE 1=1 ${dateFilter}
                
                UNION ALL
                
                SELECT 
                    DATE(created_at) as tanggal,
                    'Pembelian' as jenis,
                    CONCAT('Pembelian #', id_pembelian, ' - ', (SELECT nama FROM supplier WHERE id_supplier = pembelian.id_supplier)) as keterangan,
                    0 as pemasukan,
                    total_harga as pengeluaran,
                    created_at as urutan
                FROM pembelian
                WHERE 1=1 ${dateFilter}
                
                UNION ALL
                
                SELECT 
                    DATE(created_at) as tanggal,
                    'Pengeluaran' as jenis,
                    deskripsi as keterangan,
                    0 as pemasukan,
                    nominal as pengeluaran,
                    created_at as urutan
                FROM pengeluaran
                WHERE 1=1 ${dateFilter}
            ) as transaksi
            CROSS JOIN (SELECT @saldo := 0) as init
            ORDER BY urutan ASC
        `;
        
        const [laporan] = await db.execute(query, params);
        
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=laporan_keuangan_${moment().format('YYYYMMDD_HHmmss')}.pdf`);
        
        doc.pipe(res);
        
        // Header
        doc.fontSize(22).font('Helvetica-Bold').text('LAPORAN KEUANGAN', { align: 'center' });
        doc.moveDown(0.3);
        doc.fontSize(14).font('Helvetica-Bold').text('ANUGRAH HIJAU FLORIST & NURSERY', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('Jl. Raya Curug, Kota Serang, Banten', { align: 'center' });
        doc.fontSize(10).text('Telp: 08123456789', { align: 'center' });
        doc.moveDown(0.5);
        
        let periodeText = 'PERIODE LAPORAN';
        if (start_date && end_date) {
            periodeText += `: ${moment(start_date).format('DD/MM/YYYY')} - ${moment(end_date).format('DD/MM/YYYY')}`;
        } else {
            periodeText += ': SELURUH DATA';
        }
        
        doc.fontSize(10).font('Helvetica-Bold').text(periodeText, { align: 'center' });
        doc.fontSize(9).font('Helvetica').text(`Tanggal Cetak: ${moment().format('DD/MM/YYYY HH:mm:ss')}`, { align: 'right' });
        doc.moveDown(1.5);
        
        // Ringkasan
        let totalPemasukan = 0;
        let totalPengeluaran = 0;
        let saldoAkhir = 0;
        laporan.forEach(item => {
            totalPemasukan += (item.pemasukan || 0);
            totalPengeluaran += (item.pengeluaran || 0);
            saldoAkhir = item.saldo || 0;
        });
        
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text(`Total Pemasukan: Rp ${totalPemasukan.toLocaleString('id-ID')}`, 40, doc.y);
        doc.text(`Total Pengeluaran: Rp ${totalPengeluaran.toLocaleString('id-ID')}`, 300, doc.y);
        doc.moveDown();
        doc.text(`Saldo Akhir: Rp ${saldoAkhir.toLocaleString('id-ID')}`, 40, doc.y);
        doc.moveDown(1.5);
        
        // Tabel
        const startY = doc.y;
        const colPositions = [30, 95, 200, 320, 420, 510];
        
        doc.fontSize(9).font('Helvetica-Bold');
        doc.text('Tanggal', colPositions[0], startY);
        doc.text('Jenis', colPositions[1], startY);
        doc.text('Keterangan', colPositions[2], startY);
        doc.text('Pemasukan', colPositions[3], startY);
        doc.text('Pengeluaran', colPositions[4], startY);
        doc.text('Saldo', colPositions[5], startY);
        
        doc.moveTo(30, doc.y + 5).lineTo(570, doc.y + 5).stroke();
        
        let y = doc.y + 15;
        doc.fontSize(8).font('Helvetica');
        
        for (const item of laporan) {
            if (y > 750) {
                doc.addPage();
                y = 40;
                doc.fontSize(9).font('Helvetica-Bold');
                doc.text('Tanggal', colPositions[0], y);
                doc.text('Jenis', colPositions[1], y);
                doc.text('Keterangan', colPositions[2], y);
                doc.text('Pemasukan', colPositions[3], y);
                doc.text('Pengeluaran', colPositions[4], y);
                doc.text('Saldo', colPositions[5], y);
                doc.moveTo(30, y + 5).lineTo(570, y + 5).stroke();
                y = y + 15;
                doc.fontSize(8).font('Helvetica');
            }
            
            const tanggal = moment(item.tanggal).format('DD/MM/YYYY');
            
            doc.text(tanggal, colPositions[0], y);
            doc.text(item.jenis || 'Transaksi', colPositions[1], y);
            doc.text(item.keterangan.substring(0, 30), colPositions[2], y);
            doc.text(item.pemasukan > 0 ? `Rp ${item.pemasukan.toLocaleString('id-ID')}` : '-', colPositions[3], y);
            doc.text(item.pengeluaran > 0 ? `Rp ${item.pengeluaran.toLocaleString('id-ID')}` : '-', colPositions[4], y);
            doc.text(`Rp ${(item.saldo || 0).toLocaleString('id-ID')}`, colPositions[5], y);
            
            y += 18;
        }
        
        doc.moveTo(30, y).lineTo(570, y).stroke();
        y += 12;
        
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text(`Total Pemasukan: Rp ${totalPemasukan.toLocaleString('id-ID')}`, 40, y);
        y += 18;
        doc.text(`Total Pengeluaran: Rp ${totalPengeluaran.toLocaleString('id-ID')}`, 40, y);
        y += 18;
        doc.text(`Saldo Akhir: Rp ${saldoAkhir.toLocaleString('id-ID')}`, 40, y);
        
        y += 25;
        doc.fontSize(8).font('Helvetica');
        doc.text('===============================================================================', 40, y, { align: 'center', width: 530 });
        y += 12;
        doc.text('Terima kasih atas kepercayaan Anda kepada Anugrah Hijau Florist & Nursery', 40, y, { align: 'center', width: 530 });
        y += 12;
        doc.text('Laporan ini sah dan dapat dipertanggungjawabkan', 40, y, { align: 'center', width: 530 });
        
        doc.end();
        
    } catch (error) {
        console.error('Error export PDF gabungan:', error);
        res.status(500).json({ message: error.message });
    }
};