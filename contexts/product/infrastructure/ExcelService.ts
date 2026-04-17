import * as XLSX from 'xlsx';
import { Product, ProductId } from '../domain/Product';

export class ExcelService {
  static parseExcel(file: File): Promise<Product[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

          const products: Product[] = jsonData.map((row, index) => ({
            id: row.id?.toString() || row.ID?.toString() || `prod-${Date.now()}-${index}`,
            code: row.code?.toString() || row.Código?.toString() || row.Codigo?.toString() || '',
            description: row.description?.toString() || row.Descripción?.toString() || row.Descripcion?.toString() || '',
            unit: row.unit?.toString() || row.Unidad?.toString() || 'ud',
            price: parseFloat(row.price || row.Precio || 0),
            category: row.category?.toString() || row.Categoría?.toString() || row.Categoria?.toString() || 'General',
          }));
          resolve(products);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }

  static exportToExcel(products: Product[], fileName: string = 'productos.xlsx') {
    const ws = XLSX.utils.json_to_sheet(products.map(p => ({
      ID: p.id,
      Código: p.code,
      Descripción: p.description,
      Unidad: p.unit,
      Precio: p.price,
      Categoría: p.category
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Productos");
    XLSX.writeFile(wb, fileName);
  }
}
