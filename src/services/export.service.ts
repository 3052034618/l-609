import dayjs from 'dayjs';
import type { MonthlyReportData, Booking, Order, TrendData } from '../types';
import { mockService } from '../mock/mock.service';

export class ExportService {
  async exportMonthlyReport(month: string, format: 'pdf' | 'excel' | 'csv' = 'excel'): Promise<Blob> {
    const report = await mockService.getMonthlyReport(month);

    if (format === 'csv') {
      return this.exportToCSV(report);
    } else if (format === 'excel') {
      return this.exportToExcel(report);
    } else {
      return this.exportToPDF(report);
    }
  }

  private async exportToCSV(report: MonthlyReportData): Promise<Blob> {
    const rows: string[][] = [];

    rows.push(['月度运营报告', report.period]);
    rows.push([]);

    rows.push(['核心指标', '数值', '单位']);
    rows.push(['总营收', report.totalRevenue.toLocaleString(), '元']);
    rows.push(['平均入住率', `${report.averageOccupancyRate}%`, '%']);
    rows.push(['总预订数', report.totalBookings.toString(), '笔']);
    rows.push(['取消率', `${report.cancellationRate}%`, '%']);
    rows.push(['平均每日房价', report.averageDailyRate.toLocaleString(), '元']);
    rows.push(['每间可售房收入', report.revenuePerAvailableRoom.toLocaleString(), '元']);
    rows.push(['客户满意度', report.customerSatisfaction.toString(), '分']);
    rows.push([]);

    rows.push(['成本分析', '金额', '占比']);
    const totalCost = report.energyCost + report.laborCost + report.maintenanceCost;
    rows.push(['能源成本', report.energyCost.toLocaleString(), `${((report.energyCost / totalCost) * 100).toFixed(1)}%`]);
    rows.push(['人力成本', report.laborCost.toLocaleString(), `${((report.laborCost / totalCost) * 100).toFixed(1)}%`]);
    rows.push(['维护成本', report.maintenanceCost.toLocaleString(), `${((report.maintenanceCost / totalCost) * 100).toFixed(1)}%`]);
    rows.push([]);

    rows.push(['房型表现', '营收', '入住率']);
    report.topPerformingRoomTypes.forEach(rt => {
      rows.push([rt.name, rt.revenue.toLocaleString(), `${rt.occupancy}%`]);
    });

    const csvContent = rows.map(row => row.join(',')).join('\n');
    const BOM = '\uFEFF';
    return new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  }

  private async exportToExcel(report: MonthlyReportData): Promise<Blob> {
    const xmlContent = this.generateExcelXML(report);
    return new Blob([xmlContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  }

  private generateExcelXML(report: MonthlyReportData): string {
    const totalCost = report.energyCost + report.laborCost + report.maintenanceCost;

    return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Size="14"/>
      <Interior ss:Color="#0F172A" ss:Pattern="Solid"/>
      <Font ss:Color="#FFFFFF"/>
    </Style>
    <Style ss:ID="SectionHeader">
      <Font ss:Bold="1" ss:Size="12"/>
      <Interior ss:Color="#D4AF37" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="Number">
      <NumberFormat ss:Format="#,##0"/>
    </Style>
    <Style ss:ID="Percent">
      <NumberFormat ss:Format="0.0%"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="运营报告">
    <Table>
      <Row>
        <Cell ss:StyleID="Header"><Data ss:Type="String">月度运营报告</Data></Cell>
        <Cell ss:StyleID="Header"><Data ss:Type="String">${report.period}</Data></Cell>
      </Row>
      <Row/>
      <Row>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">核心指标</Data></Cell>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">数值</Data></Cell>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">单位</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">总营收</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${report.totalRevenue}</Data></Cell>
        <Cell><Data ss:Type="String">元</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">平均入住率</Data></Cell>
        <Cell><Data ss:Type="Number">${report.averageOccupancyRate}</Data></Cell>
        <Cell><Data ss:Type="String">%</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">总预订数</Data></Cell>
        <Cell><Data ss:Type="Number">${report.totalBookings}</Data></Cell>
        <Cell><Data ss:Type="String">笔</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">取消率</Data></Cell>
        <Cell><Data ss:Type="Number">${report.cancellationRate}</Data></Cell>
        <Cell><Data ss:Type="String">%</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">平均每日房价</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${report.averageDailyRate}</Data></Cell>
        <Cell><Data ss:Type="String">元</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">每间可售房收入</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${report.revenuePerAvailableRoom}</Data></Cell>
        <Cell><Data ss:Type="String">元</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">客户满意度</Data></Cell>
        <Cell><Data ss:Type="Number">${report.customerSatisfaction}</Data></Cell>
        <Cell><Data ss:Type="String">分</Data></Cell>
      </Row>
      <Row/>
      <Row>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">成本分析</Data></Cell>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">金额</Data></Cell>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">占比</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">能源成本</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${report.energyCost}</Data></Cell>
        <Cell><Data ss:Type="String">${((report.energyCost / totalCost) * 100).toFixed(1)}%</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">人力成本</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${report.laborCost}</Data></Cell>
        <Cell><Data ss:Type="String">${((report.laborCost / totalCost) * 100).toFixed(1)}%</Data></Cell>
      </Row>
      <Row>
        <Cell><Data ss:Type="String">维护成本</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${report.maintenanceCost}</Data></Cell>
        <Cell><Data ss:Type="String">${((report.maintenanceCost / totalCost) * 100).toFixed(1)}%</Data></Cell>
      </Row>
      <Row/>
      <Row>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">房型表现</Data></Cell>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">营收</Data></Cell>
        <Cell ss:StyleID="SectionHeader"><Data ss:Type="String">入住率</Data></Cell>
      </Row>
      ${report.topPerformingRoomTypes.map(rt => `
      <Row>
        <Cell><Data ss:Type="String">${rt.name}</Data></Cell>
        <Cell ss:StyleID="Number"><Data ss:Type="Number">${rt.revenue}</Data></Cell>
        <Cell><Data ss:Type="String">${rt.occupancy}%</Data></Cell>
      </Row>`).join('')}
    </Table>
  </Worksheet>
</Workbook>`;
  }

  private async exportToPDF(report: MonthlyReportData): Promise<Blob> {
    const htmlContent = this.generatePDFHTML(report);
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('无法打开打印窗口，请检查浏览器弹窗设置');
    }

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    return new Promise((resolve, reject) => {
      printWindow.onload = () => {
        try {
          printWindow.print();
          resolve(new Blob([htmlContent], { type: 'text/html' }));
        } catch (error) {
          reject(error);
        }
      };
      printWindow.onerror = () => reject(new Error('PDF生成失败'));
    });
  }

  private generatePDFHTML(report: MonthlyReportData): string {
    const totalCost = report.energyCost + report.laborCost + report.maintenanceCost;

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>月度运营报告 - ${report.period}</title>
  <style>
    body { font-family: 'Microsoft YaHei', sans-serif; padding: 40px; color: #0F172A; }
    .header { background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); color: #D4AF37; padding: 30px; border-radius: 8px; margin-bottom: 30px; }
    .header h1 { margin: 0; font-size: 28px; }
    .header p { margin: 10px 0 0; color: #94A3B8; }
    .section { margin-bottom: 30px; }
    .section-title { font-size: 18px; font-weight: bold; color: #0F172A; border-bottom: 2px solid #D4AF37; padding-bottom: 10px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
    .card { background: #F8FAFC; padding: 20px; border-radius: 8px; border-left: 4px solid #D4AF37; }
    .card-label { color: #64748B; font-size: 14px; margin-bottom: 5px; }
    .card-value { font-size: 24px; font-weight: bold; color: #0F172A; }
    .card-unit { font-size: 14px; color: #64748B; margin-left: 5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #E2E8F0; }
    th { background: #0F172A; color: #D4AF37; font-weight: 600; }
    tr:hover { background: #F8FAFC; }
    .positive { color: #10B981; }
    .negative { color: #EF4444; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #E2E8F0; color: #94A3B8; font-size: 12px; text-align: center; }
    @media print {
      body { padding: 0; }
      .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🏨 智慧酒店管理系统 - 月度运营报告</h1>
    <p>报告周期：${report.period} | 生成时间：${new Date().toLocaleString('zh-CN')}</p>
  </div>

  <div class="section">
    <h2 class="section-title">📊 核心运营指标</h2>
    <div class="grid">
      <div class="card">
        <div class="card-label">总营收</div>
        <div class="card-value">¥${report.totalRevenue.toLocaleString()}<span class="card-unit">元</span></div>
      </div>
      <div class="card">
        <div class="card-label">平均入住率</div>
        <div class="card-value ${report.averageOccupancyRate >= 70 ? 'positive' : 'negative'}">${report.averageOccupancyRate}<span class="card-unit">%</span></div>
      </div>
      <div class="card">
        <div class="card-label">总预订数</div>
        <div class="card-value">${report.totalBookings}<span class="card-unit">笔</span></div>
      </div>
      <div class="card">
        <div class="card-label">取消率</div>
        <div class="card-value ${report.cancellationRate <= 10 ? 'positive' : 'negative'}">${report.cancellationRate}<span class="card-unit">%</span></div>
      </div>
      <div class="card">
        <div class="card-label">平均每日房价 (ADR)</div>
        <div class="card-value">¥${report.averageDailyRate.toLocaleString()}<span class="card-unit">元</span></div>
      </div>
      <div class="card">
        <div class="card-label">每间可售房收入 (RevPAR)</div>
        <div class="card-value">¥${report.revenuePerAvailableRoom.toLocaleString()}<span class="card-unit">元</span></div>
      </div>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">💰 成本分析</h2>
    <table>
      <thead>
        <tr>
          <th>成本类型</th>
          <th>金额</th>
          <th>占比</th>
          <th>趋势</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>⚡ 能源成本</td>
          <td>¥${report.energyCost.toLocaleString()}</td>
          <td>${((report.energyCost / totalCost) * 100).toFixed(1)}%</td>
          <td class="negative">↑ 5.2%</td>
        </tr>
        <tr>
          <td>👥 人力成本</td>
          <td>¥${report.laborCost.toLocaleString()}</td>
          <td>${((report.laborCost / totalCost) * 100).toFixed(1)}%</td>
          <td class="positive">↓ 2.1%</td>
        </tr>
        <tr>
          <td>🔧 维护成本</td>
          <td>¥${report.maintenanceCost.toLocaleString()}</td>
          <td>${((report.maintenanceCost / totalCost) * 100).toFixed(1)}%</td>
          <td class="positive">↓ 1.5%</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2 class="section-title">🏠 房型表现排行</h2>
    <table>
      <thead>
        <tr>
          <th>排名</th>
          <th>房型</th>
          <th>营收</th>
          <th>入住率</th>
          <th>表现</th>
        </tr>
      </thead>
      <tbody>
        ${report.topPerformingRoomTypes.map((rt, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${rt.name}</td>
          <td>¥${rt.revenue.toLocaleString()}</td>
          <td class="${rt.occupancy >= 80 ? 'positive' : rt.occupancy >= 60 ? '' : 'negative'}">${rt.occupancy}%</td>
          <td>${rt.occupancy >= 80 ? '⭐⭐⭐' : rt.occupancy >= 60 ? '⭐⭐' : '⭐'}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2 class="section-title">😊 客户满意度</h2>
    <div class="card">
      <div class="card-value" style="font-size: 48px;">${'★'.repeat(Math.floor(report.customerSatisfaction))}${'☆'.repeat(5 - Math.floor(report.customerSatisfaction))}</div>
      <div class="card-label">综合评分：${report.customerSatisfaction} / 5.0</div>
    </div>
  </div>

  <div class="footer">
    <p>本报告由智慧酒店管理系统自动生成 | © 2024 智慧酒店管理系统</p>
  </div>
</body>
</html>`;
  }

  async exportBookings(startDate: Date, endDate: Date, format: 'csv' | 'excel' = 'csv'): Promise<Blob> {
    const bookings = mockService.getBookingsList();
    const filteredBookings = bookings.filter(b => {
      const bookingDate = new Date(b.createdAt);
      return bookingDate >= startDate && bookingDate <= endDate;
    });

    if (format === 'csv') {
      return this.exportBookingsToCSV(filteredBookings);
    } else {
      return this.exportBookingsToExcel(filteredBookings);
    }
  }

  private exportBookingsToCSV(bookings: Booking[]): Promise<Blob> {
    const headers = ['预订ID', '用户ID', '资源类型', '资源ID', '开始时间', '结束时间', '状态', '总价', '创建时间'];
    const rows = bookings.map(b => [
      b.id,
      b.userId,
      b.resourceType,
      b.resourceId,
      new Date(b.startTime).toLocaleString('zh-CN'),
      new Date(b.endTime).toLocaleString('zh-CN'),
      b.status,
      b.totalPrice.toString(),
      new Date(b.createdAt).toLocaleString('zh-CN'),
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const BOM = '\uFEFF';
    return Promise.resolve(new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' }));
  }

  private exportBookingsToExcel(bookings: Booking[]): Promise<Blob> {
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="预订记录">
    <Table>
      <Row>
        <Cell><Data ss:Type="String">预订ID</Data></Cell>
        <Cell><Data ss:Type="String">用户ID</Data></Cell>
        <Cell><Data ss:Type="String">资源类型</Data></Cell>
        <Cell><Data ss:Type="String">开始时间</Data></Cell>
        <Cell><Data ss:Type="String">结束时间</Data></Cell>
        <Cell><Data ss:Type="String">状态</Data></Cell>
        <Cell><Data ss:Type="String">总价</Data></Cell>
      </Row>
      ${bookings.map(b => `
      <Row>
        <Cell><Data ss:Type="String">${b.id}</Data></Cell>
        <Cell><Data ss:Type="String">${b.userId}</Data></Cell>
        <Cell><Data ss:Type="String">${b.resourceType}</Data></Cell>
        <Cell><Data ss:Type="String">${new Date(b.startTime).toLocaleString('zh-CN')}</Data></Cell>
        <Cell><Data ss:Type="String">${new Date(b.endTime).toLocaleString('zh-CN')}</Data></Cell>
        <Cell><Data ss:Type="String">${b.status}</Data></Cell>
        <Cell><Data ss:Type="Number">${b.totalPrice}</Data></Cell>
      </Row>`).join('')}
    </Table>
  </Worksheet>
</Workbook>`;

    return Promise.resolve(new Blob([xmlContent], { type: 'application/vnd.ms-excel;charset=utf-8;' }));
  }

  async exportOrders(startDate: Date, endDate: Date, format: 'csv' | 'excel' = 'csv'): Promise<Blob> {
    const orders = await mockService.getOrders();
    const filteredOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= startDate && orderDate <= endDate;
    });

    const headers = ['订单ID', '用户ID', '类型', '状态', '总金额', '创建时间', '更新时间'];
    const rows = filteredOrders.map(o => [
      o.id,
      o.userId,
      o.type,
      o.status,
      o.totalAmount.toString(),
      new Date(o.createdAt).toLocaleString('zh-CN'),
      new Date(o.updatedAt).toLocaleString('zh-CN'),
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const BOM = '\uFEFF';
    return new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  }

  async exportTrendData(days: number = 30): Promise<Blob> {
    const trendData = await mockService.getTrendData(days);
    return this.exportTrendDataToCSV(trendData);
  }

  private exportTrendDataToCSV(trendData: TrendData): Promise<Blob> {
    const headers = ['日期', '入住率(%)', '能耗(kWh)', '营收(元)', '翻台率(%)'];
    const rows = trendData.occupancyRate.map((point, index) => [
      point.date,
      point.value.toString(),
      trendData.energyConsumption[index].value.toString(),
      trendData.revenue[index].value.toString(),
      trendData.turnoverRate[index].value.toString(),
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const BOM = '\uFEFF';
    return Promise.resolve(new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' }));
  }

  downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  generateFilename(prefix: string, format: string): string {
    const timestamp = dayjs().format('YYYYMMDD_HHmmss');
    return `${prefix}_${timestamp}.${format}`;
  }
}

export const exportService = new ExportService();
