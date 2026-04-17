'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Upload, 
  Download, 
  Trash2, 
  Edit, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Save,
  X,
  Menu,
  Filter,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { ExcelService } from '@/contexts/product/infrastructure/ExcelService';
import { Product } from '@/contexts/product/domain/Product';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useIsMobile } from '@/hooks/use-mobile';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const getCategoryColor = (category: string) => {
  const cat = category.toLowerCase();
  if (cat.includes('material')) return 'bg-blue-50 text-blue-600 border-blue-100';
  if (cat.includes('mano de obra') || cat.includes('personal')) return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  if (cat.includes('maquinaria')) return 'bg-orange-50 text-orange-600 border-orange-100';
  if (cat.includes('instalacion')) return 'bg-purple-50 text-purple-600 border-purple-100';
  if (cat.includes('pintura')) return 'bg-pink-50 text-pink-600 border-pink-100';
  if (cat.includes('acabado')) return 'bg-indigo-50 text-indigo-600 border-indigo-100';
  if (cat.includes('estructura')) return 'bg-cyan-50 text-cyan-600 border-cyan-100';
  return 'bg-slate-50 text-slate-600 border-slate-100';
};

const DEFAULT_PRODUCTS: Product[] = [
  { id: '1', code: 'MT-001', description: 'Cemento Portland Tipo I - Saco 50kg', unit: 'sac', price: 9.50, category: 'Materiales' },
  { id: '2', code: 'MT-002', description: 'Arena Lavada de Rio - m3', unit: 'm3', price: 22.00, category: 'Materiales' },
  { id: '3', code: 'MT-003', description: 'Ladrillo Hueco 7x12x25 - Palet 300ud', unit: 'pal', price: 145.00, category: 'Materiales' },
  { id: '4', code: 'MO-001', description: 'Oficial de Primera - Hora', unit: 'h', price: 24.50, category: 'Mano de Obra' },
  { id: '5', code: 'MO-002', description: 'Peón Especialista - Hora', unit: 'h', price: 18.20, category: 'Mano de Obra' },
  { id: '6', code: 'MQ-001', description: 'Hormigonera Eléctrica 150L - Alquiler día', unit: 'día', price: 12.00, category: 'Maquinaria' },
  { id: '7', code: 'MT-004', description: 'Varilla Corrugada Ø12mm - 6m', unit: 'ud', price: 8.75, category: 'Materiales' },
  { id: '8', code: 'MT-005', description: 'Panel Yeso Laminado 13mm 1.2x2.5m', unit: 'm2', price: 11.30, category: 'Materiales' },
  { id: '9', code: 'IN-001', description: 'Cable Cobre 2.5mm Libre Halógenos - 100m', unit: 'rol', price: 65.00, category: 'Instalaciones' },
  { id: '10', code: 'IN-002', description: 'Tubo PVC Sanitarios Ø110mm - 3m', unit: 'ud', price: 14.20, category: 'Instalaciones' },
  { id: '11', code: 'AC-001', description: 'Pintura Plástica Blanco Mate - Cubo 15L', unit: 'ud', price: 42.15, category: 'Pinturas' },
  { id: '12', code: 'AC-002', description: 'Imprimación Fijadora - Garrafa 5L', unit: 'ud', price: 18.90, category: 'Pinturas' },
  { id: '13', code: 'MT-006', description: 'Malla Electrosoldada 15x15x6mm 2.2x6m', unit: 'm2', price: 6.45, category: 'Materiales' },
  { id: '14', code: 'IN-003', description: 'Cuadro Eléctrico 24 Módulos Empotrar', unit: 'ud', price: 28.50, category: 'Instalaciones' },
  { id: '15', code: 'MO-003', description: 'Alicatador Oficial - Hora', unit: 'h', price: 25.80, category: 'Mano de Obra' },
  { id: '16', code: 'MQ-002', description: 'Andamio Tubular - Alquiler semana/m2', unit: 'm2', price: 3.40, category: 'Maquinaria' },
  { id: '17', code: 'MT-007', description: 'Yeso Negro para Guarnecidos - Saco 20kg', unit: 'sac', price: 4.80, category: 'Materiales' },
  { id: '18', code: 'IN-004', description: 'Grifería Monomando Lavabo Cromado', unit: 'ud', price: 35.00, category: 'Instalaciones' },
  { id: '19', code: 'AC-003', description: 'Adhesivo Porcelánico Tipo C2TE - Saco 25kg', unit: 'sac', price: 12.50, category: 'Acabados' },
  { id: '20', code: 'MQ-003', description: 'Martillo Demoledor 10kg - Alquiler día', unit: 'día', price: 18.00, category: 'Maquinaria' },
];

export default function ProductDashboard() {
  const isMobile = useIsMobile();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [currentPage, setCurrentPage] = useState(1);
  const [isEditing, setIsEditing] = useState<Product | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [preocResults, setPreocResults] = useState<any[]>([]);
  const [isSearchingPreoc, setIsSearchingPreoc] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);
  const [alertInfo, setAlertInfo] = useState<{ title: string; message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Advanced Filter States
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortConfig, setSortConfig] = useState<{ field: keyof Product | 'none'; direction: 'asc' | 'desc' }>({ field: 'none', direction: 'asc' });

  const itemsPerPage = 8;

  // Solo cargamos en el montaje
  useEffect(() => {
    const timer = setTimeout(() => {
      const savedProducts = localStorage.getItem('products');
      
      if (savedProducts) {
        try {
          const parsed = JSON.parse(savedProducts);
          if (parsed && Array.isArray(parsed) && parsed.length > 0) {
            setProducts(parsed);
          } else {
            setProducts(DEFAULT_PRODUCTS);
            localStorage.setItem('products', JSON.stringify(DEFAULT_PRODUCTS));
          }
        } catch (e) {
          console.error('Error parsing local storage', e);
          setProducts(DEFAULT_PRODUCTS);
        }
      } else {
        setProducts(DEFAULT_PRODUCTS);
        localStorage.setItem('products', JSON.stringify(DEFAULT_PRODUCTS));
      }
      
      setIsInitialized(true);
      setIsMounted(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Solo guardamos en localStorage cuando cambian los productos y ya se ha inicializado
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('products', JSON.stringify(products));
  }, [products, isInitialized]);

  // Auto-close alerts
  useEffect(() => {
    if (alertInfo && alertInfo.type === 'success') {
      const timer = setTimeout(() => {
        setAlertInfo(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [alertInfo]);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return ['Todas', ...Array.from(cats)].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchesSearch = p.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
      
      const min = minPrice !== '' ? parseFloat(minPrice) : -Infinity;
      const max = maxPrice !== '' ? parseFloat(maxPrice) : Infinity;
      const matchesPrice = p.price >= min && p.price <= max;

      return matchesSearch && matchesCategory && matchesPrice;
    });

    if (sortConfig.field !== 'none') {
      result = [...result].sort((a, b) => {
        const valA = a[sortConfig.field as keyof Product];
        const valB = b[sortConfig.field as keyof Product];

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortConfig.direction === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
        }

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
        }

        return 0;
      });
    }

    return result;
  }, [products, searchQuery, selectedCategory, minPrice, maxPrice, sortConfig]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  
  const activeFiltersCount = useMemo(() => [
    searchQuery !== '',
    selectedCategory !== 'Todas',
    minPrice !== '',
    maxPrice !== '',
    sortConfig.field !== 'none'
  ].filter(Boolean).length, [searchQuery, selectedCategory, minPrice, maxPrice, sortConfig]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const newProducts = await ExcelService.parseExcel(file);
        setProducts(newProducts);
        setCurrentPage(1);
        setAlertInfo({ title: 'Éxito', message: 'Archivo procesado correctamente.', type: 'success' });
      } catch (err) {
        setAlertInfo({ title: 'Error', message: 'Error al procesar el Excel. Asegúrese de que el formato sea correcto.', type: 'error' });
      }
    }
  };

  const handleExport = () => {
    ExcelService.exportToExcel(products);
  };

  const handleReset = React.useCallback(() => {
    setConfirmAction({
      title: 'Restablecer Catálogo',
      message: '¿Desea restablecer todos los datos al catálogo por defecto de 20 productos? Se perderán todos los cambios actuales.',
      onConfirm: () => {
        setProducts(DEFAULT_PRODUCTS);
        localStorage.setItem('products', JSON.stringify(DEFAULT_PRODUCTS));
        setCurrentPage(1);
        setSelectedCategory('Todas');
        setConfirmAction(null);
        setAlertInfo({ title: 'Restablecido', message: 'Catálogo restablecido correctamente.', type: 'success' });
      }
    });
  }, []);

  const handleDelete = React.useCallback((id: string) => {
    setConfirmAction({
      title: 'Eliminar Producto',
      message: '¿Está seguro de que desea eliminar este producto? Esta acción no se puede deshacer.',
      onConfirm: () => {
        console.log('Deleting product:', id);
        setProducts(prev => {
          const filtered = prev.filter(p => p.id !== id);
          console.log('New product count:', filtered.length);
          return filtered;
        });
        setConfirmAction(null);
        setAlertInfo({ title: 'Eliminado', message: 'Producto eliminado del inventario.', type: 'success' });
      }
    });
  }, []);

  const handleSaveProduct = React.useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData: Product = {
      id: isEditing?.id || `prod-${new Date().getTime()}`,
      code: formData.get('code') as string,
      description: formData.get('description') as string,
      unit: formData.get('unit') as string,
      price: parseFloat(formData.get('price') as string),
      category: formData.get('category') as string,
    };

    if (isEditing) {
      setProducts(prev => prev.map(p => p.id === isEditing.id ? productData : p));
    } else {
      setProducts(prev => [productData, ...prev]);
      setCurrentPage(1); // Ir a la primera página para ver el nuevo producto
    }
    setIsEditing(null);
    setIsAdding(false);
    setAlertInfo({ 
      title: isEditing ? 'Actualizado' : 'Creado', 
      message: `Producto ${isEditing ? 'actualizado' : 'añadido'} correctamente.`, 
      type: 'success' 
    });
  }, [isEditing]);

  const handleSort = (field: keyof Product) => {
    setSortConfig(current => ({
      field,
      direction: current.field === field && current.direction === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  const searchInPreoc = async () => {
    if (!searchQuery) return;
    setIsSearchingPreoc(true);
    setPreocResults([]);
    try {
      const resp = await fetch(`/api/preoc/search?q=${encodeURIComponent(searchQuery)}`);
      if (!resp.ok) throw new Error('Query failed');
      
      const data = await resp.json();
      console.log('Preoc search results:', data);
      
      if (data.found && data.results.length > 0) {
        setPreocResults(data.results);
      } else {
        setAlertInfo({ title: 'Sin Resultados', message: 'No se encontraron resultados específicos en Preoc.es para esta búsqueda.', type: 'info' });
      }
    } catch (err) {
      console.error('Preoc search error:', err);
      setAlertInfo({ title: 'Error de Conexión', message: 'Hubo un problema al conectar con el servicio de búsqueda de Preoc.es.', type: 'error' });
    } finally {
      setIsSearchingPreoc(false);
    }
  };

  const addPreocProduct = React.useCallback((p: any) => {
    const timestamp = new Date().getTime();
    const newProduct: Product = {
      id: `preoc-${timestamp}`,
      ...p,
      price: parseFloat(p.price)
    };
    setProducts(prev => [newProduct, ...prev]);
    setPreocResults([]);
    setCurrentPage(1);
    setSearchQuery(''); // Limpiamos la búsqueda para ver el nuevo producto en la lista completa
    setAlertInfo({ title: 'Añadido', message: 'Producto añadido correctamente desde Preoc.es', type: 'success' });
  }, []);

  const addAllPreocProducts = React.useCallback(() => {
    const timestamp = new Date().getTime();
    const newProducts: Product[] = preocResults.map((r, i) => ({
      id: `preoc-${timestamp}-${i}`,
      ...r,
      price: parseFloat(r.price)
    }));
    
    setProducts(prev => [...newProducts, ...prev]);
    setPreocResults([]);
    setCurrentPage(1);
    setSearchQuery('');
    setAlertInfo({ 
      title: 'Importación Masiva', 
      message: `${newProducts.length} productos añadidos correctamente desde Preoc.es`, 
      type: 'success' 
    });
  }, [preocResults]);

  const resetFilters = React.useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('Todas');
    setMinPrice('');
    setMaxPrice('');
    setSortConfig({ field: 'none', direction: 'asc' });
    setCurrentPage(1);
  }, []);

  return (
    <div className="min-h-screen bg-app-bg text-text-main font-sans flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-surface border-b border-border-subtle px-4 md:px-6 flex items-center justify-between shrink-0 shadow-sm z-30">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="md:hidden p-2 hover:bg-app-bg rounded-md text-text-muted"
          >
            <Menu size={20} />
          </button>
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-white font-bold shrink-0">P</div>
          <h1 className="text-sm md:text-lg font-semibold text-primary tracking-tight truncate">Inventario Preoc Sync</h1>
        </div>
        <div className="flex items-center gap-2 md:gap-3 text-sm text-text-muted">
          <div className="hidden sm:flex items-center gap-2">
            <span className="opacity-70 text-xs">Estado:</span>
            <span className="bg-[#ecfdf5] text-success px-2 py-0.5 rounded-full font-semibold border border-[#10b98133] text-[10px] md:text-xs whitespace-nowrap">
              ✓ Activo
            </span>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="md:hidden bg-primary text-white p-2 rounded-md shadow-sm"
          >
            <Plus size={20} />
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar / Filters - Mobile Overlay */}
        {(isMenuOpen || !isMobile) && (
          <aside 
            className={cn(
              "bg-surface border-r border-border-subtle p-6 flex flex-col gap-8 z-40",
              isMobile ? "fixed inset-y-0 left-0 w-[280px] shadow-2xl" : "w-[240px] relative shrink-0"
            )}
          >
            <div className="flex items-center justify-between md:hidden mb-4">
                <span className="font-bold text-primary text-sm uppercase tracking-wider">Menú</span>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 -mr-2 text-text-muted">
                  <X size={20} />
                </button>
              </div>

              <div className="sidebar-section">
                <div className="flex items-center gap-2 mb-4">
                  <Filter size={14} className="text-text-muted" />
                  <h3 className="text-[11px] uppercase font-bold text-text-muted tracking-wider">Categorías</h3>
                </div>
                <div className="flex flex-col gap-1 overflow-y-auto max-h-[60vh]">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => { setSelectedCategory(cat); setCurrentPage(1); if(isMobile) setIsMenuOpen(false); }}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors flex items-center gap-2",
                        selectedCategory === cat 
                          ? "bg-primary/5 text-primary font-semibold border-l-2 border-primary" 
                          : "text-text-main hover:bg-app-bg"
                      )}
                    >
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full shrink-0",
                        cat === 'Todas' ? "bg-primary" : getCategoryColor(cat).split(' ')[1].replace('text-', 'bg-')
                      )} />
                      <span className="truncate">{cat}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="sidebar-section">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal size={14} className="text-text-muted" />
                    <h3 className="text-[11px] uppercase font-bold text-text-muted tracking-wider">Filtros Avanzados</h3>
                  </div>
                  {activeFiltersCount > 0 && (
                    <span className="bg-primary text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold">
                      {activeFiltersCount}
                    </span>
                  )}
                </div>
                
                <div className="space-y-4">
                  {/* Price Range */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase">Rango de Precio (€)</label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 group">
                        <input 
                          type="number" 
                          placeholder="Min"
                          value={minPrice}
                          onChange={(e) => { setMinPrice(e.target.value); setCurrentPage(1); }}
                          className="w-full bg-[#f8fafc] border border-border-subtle rounded-md pl-2 pr-6 py-2 text-xs outline-none focus:border-primary transition-all"
                        />
                        {minPrice && (
                          <button onClick={() => setMinPrice('')} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-red-500">
                            <X size={10} />
                          </button>
                        )}
                      </div>
                      <span className="text-text-muted text-[10px]">al</span>
                      <div className="relative flex-1 group">
                        <input 
                          type="number" 
                          placeholder="Max"
                          value={maxPrice}
                          onChange={(e) => { setMaxPrice(e.target.value); setCurrentPage(1); }}
                          className="w-full bg-[#f8fafc] border border-border-subtle rounded-md pl-2 pr-6 py-2 text-xs outline-none focus:border-primary transition-all"
                        />
                        {maxPrice && (
                          <button onClick={() => setMaxPrice('')} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-red-500">
                            <X size={10} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Ordering */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase">Ordenar por</label>
                    <select 
                      value={`${sortConfig.field}-${sortConfig.direction}`}
                      onChange={(e) => {
                        const [field, direction] = e.target.value.split('-');
                        setSortConfig({ field: field as any, direction: direction as any });
                        setCurrentPage(1);
                      }}
                      className="w-full bg-[#f8fafc] border border-border-subtle rounded-md px-3 py-2 text-xs outline-none focus:border-primary cursor-pointer appearance-none"
                    >
                      <option value="none-asc">Sin orden (Relevancia)</option>
                      <option value="price-asc">Precio: Menor a Mayor</option>
                      <option value="price-desc">Precio: Mayor a Menor</option>
                      <option value="description-asc">Nombre: A-Z</option>
                      <option value="description-desc">Nombre: Z-A</option>
                    </select>
                  </div>

                  {activeFiltersCount > 0 && (
                    <button 
                      onClick={resetFilters}
                      className="w-full py-2.5 text-[10px] font-bold uppercase tracking-wider text-text-muted hover:text-red-500 transition-colors flex items-center justify-center gap-1.5 border border-dashed border-border-subtle rounded-md bg-white hover:bg-red-50/30"
                    >
                      <X size={12} />
                      Limpiar Filtros
                    </button>
                  )}
                </div>
              </div>
              
              <div className="mt-auto space-y-3">
                <button 
                  onClick={() => setIsAdding(true)}
                  className="hidden md:flex bg-primary text-white w-full px-4 py-2.5 rounded-md items-center justify-center gap-2 hover:opacity-90 transition-opacity font-semibold text-sm shadow-sm"
                >
                  <Plus size={18} />
                  Nuevo Producto
                </button>
                <label className="cursor-pointer bg-white border border-border-subtle text-text-main w-full px-4 py-2.5 rounded-md flex items-center justify-center gap-2 hover:bg-app-bg transition-colors font-semibold text-sm">
                  <Upload size={16} className="text-primary" />
                  Importar Excel
                  <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleFileUpload} />
                </label>
                <button 
                  onClick={handleExport}
                  className="bg-white border border-border-subtle text-text-main w-full px-4 py-2.5 rounded-md flex items-center justify-center gap-2 hover:bg-app-bg transition-colors font-semibold text-sm"
                >
                  <Download size={16} className="text-accent" />
                  Exportar Datos
                </button>

                <button 
                  onClick={handleReset}
                  className="bg-red-50 border border-red-100 text-red-600 w-full px-4 py-2.5 rounded-md flex items-center justify-center gap-2 hover:bg-red-100 transition-colors font-semibold text-sm"
                >
                  <AlertCircle size={16} />
                  Restablecer Catálogo
                </button>
              </div>
            </aside>
          )}

        {/* Backdrop for mobile */}
        {isMobile && isMenuOpen && (
          <div 
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 bg-text-main/20 backdrop-blur-sm z-30"
          />
        )}

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-app-bg overflow-hidden relative">
          <section className="flex-1 p-4 md:p-6 flex flex-col gap-4 md:gap-6 overflow-hidden">
            {/* Toolbar */}
            <div className="toolbar bg-surface p-3 md:p-4 rounded-lg shadow-sm border border-border-subtle flex flex-col md:flex-row gap-3">
              <div className="flex-1 flex border border-border-subtle rounded-md overflow-hidden bg-white group focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <div className="flex items-center pl-3 text-text-muted">
                  <Search size={16} />
                </div>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar código o descripción..."
                  className="flex-1 px-3 py-2.5 outline-none text-sm min-w-0"
                />
                
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="px-2 text-text-muted hover:text-red-500 transition-colors"
                    title="Limpiar búsqueda"
                  >
                    <X size={16} />
                  </button>
                )}

                <button 
                  onClick={searchInPreoc}
                  className="bg-primary text-white px-4 md:px-6 flex items-center gap-2 font-semibold text-xs md:text-sm hover:opacity-95 transition-opacity"
                >
                  <span className="hidden sm:inline">Buscar en Preoc</span>
                  <span className="sm:hidden uppercase tracking-wider">Sync</span>
                </button>
              </div>
              
              <button 
                onClick={() => setIsMenuOpen(true)}
                className="md:hidden border border-border-subtle p-2.5 rounded-md bg-white text-text-muted relative shrink-0 flex items-center justify-center"
              >
                <SlidersHorizontal size={18} />
                {activeFiltersCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ring-2 ring-white">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              {activeFiltersCount > 0 && (
                <button 
                  onClick={resetFilters}
                  className="flex border border-red-200 p-2.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors shrink-0 items-center justify-center gap-2 text-xs font-bold"
                  title="Restablecer todos los filtros"
                >
                  <X size={18} />
                  <span className="md:inline">RESTABLECER</span>
                </button>
              )}

              <button 
                onClick={() => setIsAdding(true)}
                className="hidden md:flex bg-white border border-primary text-primary px-5 rounded-md font-semibold text-sm hover:bg-primary/5 transition-colors items-center gap-2"
              >
                <Plus size={18} />
                Manual
              </button>
            </div>

            {/* Product Display */}
            <div className="product-list-container bg-surface rounded-lg border border-border-subtle shadow-sm flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-auto p-0 md:p-0">
                {/* Desktop Table View */}
                {(!isMounted || !isMobile) && (
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="sticky top-0 bg-[#f1f5f9] z-10">
                      <tr>
                        <SortableHeader 
                          label="Código" 
                          field="code" 
                          sortConfig={sortConfig} 
                          onSort={handleSort} 
                          className="w-32" 
                        />
                        <SortableHeader 
                          label="Descripción" 
                          field="description" 
                          sortConfig={sortConfig} 
                          onSort={handleSort} 
                        />
                        <th className="px-5 py-3.5 font-semibold text-text-muted border-b border-border-subtle w-40">Categoría</th>
                        <th className="px-5 py-3.5 font-semibold text-text-muted border-b border-border-subtle w-24">Unidad</th>
                        <SortableHeader 
                          label="Precio" 
                          field="price" 
                          sortConfig={sortConfig} 
                          onSort={handleSort} 
                          className="w-28" 
                        />
                        <th className="px-5 py-3.5 font-semibold text-text-muted border-b border-border-subtle w-32 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {filteredProducts.length === 0 ? (
                        <EmptyState 
                          searchInPreoc={searchInPreoc} 
                          isSearchingPreoc={isSearchingPreoc} 
                          searchQuery={searchQuery} 
                          resetFilters={resetFilters}
                          activeFiltersCount={activeFiltersCount}
                          isTable={true}
                        />
                      ) : (
                        paginatedProducts.map((p) => (
                          <ProductRow key={p.id} p={p} setIsEditing={setIsEditing} handleDelete={handleDelete} />
                        ))
                      )}
                    </tbody>
                  </table>
                )}

                {/* Mobile Card View */}
                {(isMounted && isMobile) && (
                  <div className="divide-y divide-border-subtle">
                    {filteredProducts.length === 0 ? (
                      <div className="p-8">
                        <EmptyState 
                          searchInPreoc={searchInPreoc} 
                          isSearchingPreoc={isSearchingPreoc} 
                          searchQuery={searchQuery}
                          resetFilters={resetFilters}
                          activeFiltersCount={activeFiltersCount}
                        />
                      </div>
                    ) : (
                      paginatedProducts.map((p) => (
                        <ProductCard key={p.id} p={p} setIsEditing={setIsEditing} handleDelete={handleDelete} />
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Pagination Bar */}
              <div className="pagination-bar px-4 md:px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border-subtle bg-surface shrink-0">
                <div className="text-[10px] md:text-xs text-text-muted order-2 sm:order-1">
                  Mostrando <span className="font-semibold text-text-main">
                    {filteredProducts.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}
                  </span> a <span className="font-semibold text-text-main">
                    {Math.min(currentPage * itemsPerPage, filteredProducts.length)}
                  </span> de <span className="font-semibold text-text-main">{filteredProducts.length}</span>
                </div>
                <div className="flex items-center gap-1.5 order-1 sm:order-2">
                  <button 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => prev - 1)}
                    className="p-2 border border-border-subtle rounded-md bg-white hover:bg-app-bg disabled:opacity-30 flex items-center justify-center transition-colors"
                    aria-label="Anterior"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  <div className="flex gap-1">
                    {isMobile ? (
                      <span className="px-3 py-1.5 text-xs font-bold border border-primary text-primary rounded-md bg-primary/5">
                        {currentPage} / {Math.max(1, totalPages)}
                      </span>
                    ) : (
                      [...Array(totalPages)].map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentPage(i + 1)}
                          className={cn(
                            "w-8 h-8 flex items-center justify-center rounded text-xs font-bold border transition-all",
                            currentPage === i + 1 
                              ? "bg-primary border-primary text-white shadow-sm" 
                              : "border-border-subtle text-text-main hover:bg-[#f8fafc]"
                          )}
                        >
                          {i + 1}
                        </button>
                      ))
                    )}
                  </div>

                  <button 
                    disabled={currentPage === totalPages || totalPages === 0}
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    className="p-2 border border-border-subtle rounded-md bg-white hover:bg-app-bg disabled:opacity-30 flex items-center justify-center transition-colors"
                    aria-label="Siguiente"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

       {/* Preoc Search Results Modal */}
      {preocResults.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-text-main/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-lg shadow-xl border border-border-subtle w-full max-w-md overflow-hidden">
            <div className="bg-[#fffbea] border-b border-[#fef3c7] p-5 border-l-4 border-accent">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-[#92400e] text-sm">Producto encontrado en Preoc.es</h3>
                  <button onClick={() => setPreocResults([])} className="text-[#b45309] hover:opacity-70"><X size={18} /></button>
                </div>
                <p className="text-[#b45309] text-xs leading-relaxed mb-4">
                  He encontrado los siguientes conceptos. ¿Deseas añadirlos a tu base de datos local?
                </p>
                
                {preocResults.length > 1 && (
                  <button 
                    onClick={addAllPreocProducts}
                    className="w-full mb-4 bg-accent text-white py-2.5 rounded-md font-bold text-xs uppercase tracking-tight shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                  >
                    <Plus size={16} />
                    Añadir los {preocResults.length} resultados
                  </button>
                )}

                <div className="space-y-3">
                  {preocResults.map((r, i) => (
                    <div key={i} className="bg-white/80 p-3 rounded border border-[#fef3c7] flex justify-between items-center">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-text-muted opacity-60">{r.code}</div>
                        <div className="text-xs font-bold text-text-main">{r.description}</div>
                        <div className="text-xs font-semibold text-accent mt-0.5">{r.price} € / {r.unit}</div>
                      </div>
                      <button 
                        onClick={() => addPreocProduct(r)}
                        className="bg-accent text-white px-3 py-1.5 rounded text-[11px] font-bold hover:opacity-90 transition-opacity"
                      >
                        Añadir
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-[#fef3c7] flex justify-end">
                   <button onClick={() => setPreocResults([])} className="text-xs font-semibold text-[#d48c0a] hover:underline">
                    Descartar
                   </button>
                </div>
              </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-text-main/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-lg shadow-xl border border-border-subtle w-full max-w-sm overflow-hidden anim-fade-in">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4 text-accent">
                <AlertCircle size={24} />
                <h3 className="font-bold text-sm uppercase tracking-tight">{confirmAction.title}</h3>
              </div>
              <p className="text-text-main text-sm leading-relaxed mb-6">
                {confirmAction.message}
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setConfirmAction(null)}
                  className="flex-1 bg-[#f1f5f9] text-text-muted py-3 rounded-md font-bold text-[10px] uppercase tracking-wider hover:bg-[#e2e8f0] transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmAction.onConfirm}
                  className="flex-1 bg-accent text-white py-3 rounded-md font-bold text-[10px] uppercase tracking-wider hover:opacity-90 transition-opacity shadow-sm"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert Modal */}
      {alertInfo && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[110] w-full max-w-sm px-6">
          <div className={cn(
            "rounded-lg shadow-lg border p-4 flex items-start gap-3 transition-all animate-in fade-in slide-in-from-top-4",
            alertInfo.type === 'success' ? "bg-white border-success/20 shadow-success/10" : "bg-white border-red-100 shadow-red-100/10"
          )}>
            {alertInfo.type === 'success' ? (
              <CheckCircle2 className="text-success shrink-0" size={20} />
            ) : (
              <AlertCircle className="text-red-500 shrink-0" size={20} />
            )}
            <div className="flex-1">
              <h4 className={cn(
                "font-bold text-xs uppercase tracking-tight",
                alertInfo.type === 'success' ? "text-success" : "text-red-500"
              )}>{alertInfo.title}</h4>
              <p className="text-text-main text-xs mt-1 leading-snug">{alertInfo.message}</p>
            </div>
            <button onClick={() => setAlertInfo(null)} className="text-text-muted hover:text-text-main">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* CRUD Modal */}
      {(isEditing || isAdding) && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 bg-text-main/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-t-2xl md:rounded-lg shadow-xl border border-border-subtle w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#f1f5f9] border-b border-border-subtle px-6 py-4 flex justify-between items-center shrink-0">
                <div className="flex flex-col">
                  <h3 className="font-bold text-xs text-primary uppercase tracking-tight">
                    {isEditing ? 'Editar Registro' : 'Nuevo Registro'}
                  </h3>
                  <p className="text-[10px] text-text-muted font-medium">Completa todos los campos obligatorios</p>
                </div>
                <button onClick={() => { setIsEditing(null); setIsAdding(false); }} className="text-text-muted hover:text-text-main p-1"><X size={20} /></button>
              </div>
              
              <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Descripción del Producto</label>
                    <textarea 
                      name="description"
                      rows={2}
                      defaultValue={isEditing?.description || ''}
                      required
                      placeholder="Ej: Hormigón para armar HA-25..."
                      className="w-full bg-[#f8fafc] border border-border-subtle rounded-md px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all resize-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Código Referencia</label>
                    <input 
                      name="code"
                      defaultValue={isEditing?.code || ''}
                      required
                      placeholder="Ej: H-25-A"
                      className="w-full bg-[#f8fafc] border border-border-subtle rounded-md px-4 py-2.5 text-sm font-mono focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Categoría</label>
                    <input 
                      name="category"
                      defaultValue={isEditing?.category || ''}
                      required
                      placeholder="Ej: Estructuras"
                      className="w-full bg-[#f8fafc] border border-border-subtle rounded-md px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Precio Unitario (€)</label>
                    <input 
                      name="price"
                      type="number"
                      step="0.01"
                      defaultValue={isEditing?.price || ''}
                      required
                      placeholder="0.00"
                      className="w-full bg-[#f8fafc] border border-border-subtle rounded-md px-4 py-2.5 text-sm font-mono focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Unidad Medida</label>
                    <input 
                      name="unit"
                      defaultValue={isEditing?.unit || 'ud'}
                      required
                      placeholder="ud, m3, kg..."
                      className="w-full bg-[#f8fafc] border border-border-subtle rounded-md px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-6 flex gap-3">
                    <button 
                      type="button"
                      onClick={() => { setIsEditing(null); setIsAdding(false); }}
                      className="flex-1 border border-border-subtle py-3.5 rounded-md font-bold text-[11px] uppercase tracking-wider hover:bg-gray-50 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 bg-primary text-white py-3.5 rounded-md font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-opacity shadow-lg"
                    >
                      <Save size={16} />
                      Guardar Datos
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}

// Partial Component: Empty State
function SortableHeader({ label, field, sortConfig, onSort, className }: any) {
  const isActive = sortConfig.field === field;
  return (
    <th 
      className={cn(
        "px-5 py-3.5 font-semibold text-text-muted border-b border-border-subtle cursor-pointer hover:bg-slate-100 transition-colors",
        className
      )}
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1.5">
        {label}
        <div className="flex flex-col -space-y-1">
          <ChevronUp size={10} className={cn(isActive && sortConfig.direction === 'asc' ? 'text-primary' : 'text-slate-300')} />
          <ChevronDown size={10} className={cn(isActive && sortConfig.direction === 'desc' ? 'text-primary' : 'text-slate-300')} />
        </div>
      </div>
    </th>
  );
}

function EmptyState({ searchInPreoc, isSearchingPreoc, searchQuery, resetFilters, activeFiltersCount, isTable }: any) {
  const content = (
    <div className="flex flex-col items-center gap-4 text-text-muted py-12">
      <AlertCircle size={48} className="opacity-20" />
      <div className="text-center px-4">
        <p className="font-semibold text-text-main">Sin resultados</p>
        <p className="text-xs max-w-[200px] mx-auto">No hay productos que coincidan con tu búsqueda actual.</p>
      </div>
      <div className="flex flex-col gap-2 w-full max-w-[200px]">
        {searchQuery && (
          <button 
            onClick={searchInPreoc}
            disabled={isSearchingPreoc}
            className="w-full bg-accent text-white px-6 py-2.5 rounded-md font-bold text-[11px] uppercase tracking-wider shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {isSearchingPreoc ? 'Buscando...' : 'Buscar en Preoc.es'}
            <ExternalLink size={14} />
          </button>
        )}
        {activeFiltersCount > 0 && (
          <button 
            onClick={resetFilters}
            className="w-full bg-white border border-red-200 text-red-500 px-6 py-2.5 rounded-md font-bold text-[11px] uppercase tracking-wider hover:bg-red-50 transition-all flex items-center justify-center gap-2"
          >
            Restablecer Filtros
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );

  if (isTable) {
    return (
      <tr>
        <td colSpan={6} className="p-0">
          {content}
        </td>
      </tr>
    );
  }

  return content;
}

// Partial Component: Product Row (Desktop)
function ProductRow({ p, setIsEditing, handleDelete }: any) {
  const colorClass = getCategoryColor(p.category);
  
  return (
    <tr className="hover:bg-app-bg transition-colors group">
      <td className="px-5 py-3.5 font-mono text-xs text-text-muted">{p.code}</td>
      <td className="px-5 py-3.5 font-medium leading-relaxed max-w-xs">{p.description}</td>
      <td className="px-5 py-3.5">
        <span className={cn(
          "px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-tight",
          colorClass
        )}>
          {p.category}
        </span>
      </td>
      <td className="px-5 py-3.5 text-text-muted">{p.unit}</td>
      <td className="px-5 py-3.5 font-mono font-bold text-primary">{p.price.toFixed(2)} €</td>
      <td className="px-5 py-3.5 text-right space-x-4">
        <button 
          onClick={() => setIsEditing(p)} 
          className="text-primary font-bold text-xs hover:underline decoration-2"
        >
          Editar
        </button>
        <button 
          onClick={() => handleDelete(p.id)} 
          className="text-red-500 font-bold text-xs hover:underline decoration-2"
        >
          Borrar
        </button>
      </td>
    </tr>
  );
}

// Partial Component: Product Card (Mobile)
function ProductCard({ p, setIsEditing, handleDelete }: any) {
  const colorClass = getCategoryColor(p.category);

  return (
    <div className="p-4 flex flex-col gap-3 hover:bg-app-bg transition-colors">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-mono text-text-muted uppercase tracking-widest">{p.code}</span>
          <h4 className="text-sm font-semibold leading-relaxed text-text-main pr-4">{p.description}</h4>
        </div>
        <span className={cn(
          "px-2 py-0.5 rounded text-[9px] font-bold border uppercase shrink-0",
          colorClass
        )}>
          {p.category}
        </span>
      </div>
      
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-primary">{p.price.toFixed(2)} €</span>
          <span className="text-[10px] text-text-muted font-medium">/ {p.unit}</span>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setIsEditing(p)}
            className="p-2 bg-app-bg text-primary rounded-md border border-border-subtle"
            aria-label="Editar"
          >
            <Edit size={16} />
          </button>
          <button 
            onClick={() => handleDelete(p.id)}
            className="p-2 bg-red-50 text-red-500 rounded-md border border-red-100"
            aria-label="Borrar"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
