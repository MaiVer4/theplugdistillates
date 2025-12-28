import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Package, ShoppingCart, DollarSign, Check, Clock, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';
import productsData from '../../data/products.json';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  stock: number;
  featured?: boolean;
}

interface Order {
  id: string;
  userEmail: string;
  items: any[];
  total: number;
  status: string;
  createdAt: string;
}

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    image: '',
    description: '',
    stock: '',
    featured: false,
  });

  useEffect(() => {
    fetchData();
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        console.log('👤 Usuario actual:', user.email);
        console.log('🔑 Rol del usuario:', user.user_metadata?.role || 'NO CONFIGURADO');
        console.log('📋 Metadata completa:', user.user_metadata);
        
        if (user.user_metadata?.role !== 'admin') {
          console.error('⚠️ PROBLEMA: Este usuario NO es admin. Rol actual:', user.user_metadata?.role);
          toast.error('Tu usuario no tiene permisos de administrador. Por favor, configura tu rol.');
        } else {
          console.log('✅ Usuario con permisos de admin confirmado');
        }
      } else {
        console.error('❌ No hay usuario autenticado');
      }
    } catch (error) {
      console.error('Error al verificar rol:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // Try to fetch from Supabase first
      const { data: productsFromDB, error: productsError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      // Fetch orders with their items using the view
      const { data: ordersFromDB, error: ordersError } = await supabase
        .from('orders')
        .select(`
          id,
          user_email,
          user_name,
          status,
          total,
          created_at,
          order_items (
            product_name,
            quantity,
            unit_price,
            subtotal
          )
        `)
        .order('created_at', { ascending: false });

      if (!productsError && productsFromDB && productsFromDB.length > 0) {
        setProducts(productsFromDB);
        // Also update localStorage for sync
        localStorage.setItem('admin_products', JSON.stringify(productsFromDB));
      } else {
        // Fallback to localStorage or default data
        const localProducts = localStorage.getItem('admin_products');
        if (localProducts) {
          setProducts(JSON.parse(localProducts));
        } else {
          setProducts(productsData as Product[]);
          localStorage.setItem('admin_products', JSON.stringify(productsData));
        }
      }

      if (!ordersError && ordersFromDB) {
        // Transform the data to match our Order interface
        const transformedOrders = ordersFromDB.map(order => ({
          id: order.id,
          userEmail: order.user_email,
          items: order.order_items || [],
          total: order.total,
          status: order.status,
          createdAt: order.created_at
        }));
        setOrders(transformedOrders);
        localStorage.setItem('admin_orders', JSON.stringify(transformedOrders));
      } else {
        // Fallback to localStorage
        const localOrders = localStorage.getItem('admin_orders');
        if (localOrders) {
          setOrders(JSON.parse(localOrders));
        } else {
          setOrders([]);
        }
      }
    } catch (error) {
      // Fallback to localStorage
      const localProducts = localStorage.getItem('admin_products');
      const localOrders = localStorage.getItem('admin_orders');
      
      if (localProducts) {
        setProducts(JSON.parse(localProducts));
      } else {
        setProducts(productsData as Product[]);
        localStorage.setItem('admin_products', JSON.stringify(productsData));
      }
      
      if (localOrders) {
        setOrders(JSON.parse(localOrders));
      } else {
        setOrders([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('📝 Formulario enviado:', formData);

    try {
      const newProduct: Product = {
        id: editingProduct?.id || `prod-${Date.now()}`,
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        image: formData.image,
        description: formData.description,
        featured: formData.featured,
      };

      console.log('🆕 Producto a crear:', newProduct);

      // Try Supabase first
      let supabaseSuccess = false;
      let supabaseError = null;
      
      try {
        console.log('🔄 Intentando guardar en Supabase...');
        if (editingProduct) {
          const { error } = await supabase
            .from('products')
            .update(newProduct)
            .eq('id', editingProduct.id);
          
          supabaseError = error;
          if (!error) {
            supabaseSuccess = true;
            console.log('✅ Producto actualizado en Supabase');
          } else {
            console.log('❌ Error de Supabase:', error);
          }
        } else {
          const { error } = await supabase
            .from('products')
            .insert([newProduct]);
          
          supabaseError = error;
          if (!error) {
            supabaseSuccess = true;
            console.log('✅ Producto creado en Supabase');
          } else {
            console.log('❌ Error de Supabase:', error);
          }
        }
      } catch (err) {
        console.warn('⚠️ Supabase no disponible, usando localStorage:', err);
      }

      // Always update localStorage for consistency
      console.log('💾 Guardando en localStorage...');
      const localProducts = localStorage.getItem('admin_products');
      let updatedProducts: Product[] = localProducts ? JSON.parse(localProducts) : [];

      console.log('📦 Productos actuales:', updatedProducts.length);

      if (editingProduct) {
        updatedProducts = updatedProducts.map(p => 
          p.id === editingProduct.id ? newProduct : p
        );
        console.log('✏️ Producto editado en array');
      } else {
        updatedProducts.push(newProduct);
        console.log('➕ Producto agregado al array. Total:', updatedProducts.length);
      }

      localStorage.setItem('admin_products', JSON.stringify(updatedProducts));
      console.log('💾 Guardado en localStorage exitoso');
      
      setProducts(updatedProducts);
      console.log('🔄 Estado actualizado con', updatedProducts.length, 'productos');

      // Show appropriate message
      if (supabaseSuccess) {
        toast.success(
          editingProduct ? 'Producto actualizado exitosamente' : 'Producto creado exitosamente'
        );
      } else {
        toast.success(
          editingProduct ? 'Producto actualizado (guardado localmente)' : 'Producto creado (guardado localmente)'
        );
      }
      
      setDialogOpen(false);
      resetForm();
      console.log('✅ Proceso completado');
    } catch (error: any) {
      console.error('❌ Error en handleSubmit:', error);
      toast.error('Error al guardar producto: ' + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;

    try {
      // Try Supabase first
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      // Update localStorage regardless
      const localProducts = localStorage.getItem('admin_products');
      if (localProducts) {
        const updatedProducts = JSON.parse(localProducts).filter((p: Product) => p.id !== id);
        localStorage.setItem('admin_products', JSON.stringify(updatedProducts));
        setProducts(updatedProducts);
      }

      toast.success('Producto eliminado');
      await fetchData();
    } catch (error) {
      // Still delete from localStorage
      const localProducts = localStorage.getItem('admin_products');
      if (localProducts) {
        const updatedProducts = JSON.parse(localProducts).filter((p: Product) => p.id !== id);
        localStorage.setItem('admin_products', JSON.stringify(updatedProducts));
        setProducts(updatedProducts);
      }
      
      toast.success('Producto eliminado (localmente)');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      image: product.image,
      description: product.description,
      stock: product.stock.toString(),
      featured: product.featured || false,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      image: '',
      description: '',
      stock: '',
      featured: false,
    });
  };

  const stats = {
    totalProducts: products.length,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
  };

  // Función para actualizar el estado del pedido
  const handleOrderStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      // Actualizar el estado local
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));

      toast.success('Estado del pedido actualizado');
    } catch (error: any) {
      console.error('Error actualizando estado:', error);
      toast.error('Error al actualizar el estado');
    }
  };

  // Función para obtener el badge del estado
  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline', icon: any }> = {
      'pending': { label: 'Pendiente Pago', variant: 'outline', icon: Clock },
      'processing': { label: 'Empaquetando', variant: 'secondary', icon: Package },
      'shipped': { label: 'Enviado', variant: 'default', icon: Truck },
      'delivered': { label: 'Entregado', variant: 'default', icon: CheckCircle2 },
      'cancelled': { label: 'Cancelado', variant: 'destructive', icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig['pending'];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Panel de Administración</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Pedidos</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats.totalRevenue.toLocaleString('es-CO')}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="products" className="space-y-4">
        <TabsList>
          <TabsTrigger value="products">Productos</TabsTrigger>
          <TabsTrigger value="orders">Pedidos</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Productos</h2>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Producto
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                  </DialogTitle>
                  <DialogDescription>
                    Completa los datos del producto
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Precio</Label>
                      <Input
                        id="price"
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="stock">Stock</Label>
                      <Input
                        id="stock"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image">URL de Imagen</Label>
                    <Input
                      id="image"
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      className="rounded"
                    />
                    <Label htmlFor="featured">Producto destacado</Label>
                  </div>

                  <div className="flex gap-4">
                    <Button type="submit" className="flex-1">
                      {editingProduct ? 'Actualizar' : 'Crear'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id}>
                <CardContent className="p-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  <h3 className="font-semibold mb-1">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {product.category}
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-bold">
                      ${product.price.toLocaleString('es-CO')}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Stock: {product.stock}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(product)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <h2 className="text-2xl font-bold mb-4">Gestión de Pedidos</h2>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-muted-foreground">No hay pedidos aún</p>
            ) : (
              orders.map((order) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-semibold text-lg">Pedido #{order.id.slice(-8)}</p>
                          {getStatusBadge(order.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">Cliente: {order.userEmail}</p>
                        <p className="text-sm text-muted-foreground">
                          📅 {new Date(order.createdAt).toLocaleString('es-CO', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-2xl text-primary">
                          ${order.total.toLocaleString('es-CO')}
                        </p>
                      </div>
                    </div>

                    <div className="border-t pt-4 mb-4">
                      <p className="font-medium mb-3">📦 Productos:</p>
                      <ul className="space-y-2">
                        {order.items.map((item, index) => (
                          <li key={index} className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">
                              • {item.product_name} <span className="font-medium">x{item.quantity}</span>
                            </span>
                            <span className="font-semibold">${item.subtotal.toLocaleString('es-CO')}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t pt-4">
                      <Label htmlFor={`status-${order.id}`} className="mb-2 block">
                        Cambiar Estado del Pedido:
                      </Label>
                      <Select
                        value={order.status}
                        onValueChange={(value) => handleOrderStatusChange(order.id, value)}
                      >
                        <SelectTrigger id={`status-${order.id}`}>
                          <SelectValue placeholder="Seleccionar estado" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              Pendiente Pago
                            </div>
                          </SelectItem>
                          <SelectItem value="processing">
                            <div className="flex items-center gap-2">
                              <Package className="h-4 w-4" />
                              Empaquetando
                            </div>
                          </SelectItem>
                          <SelectItem value="shipped">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              Enviado
                            </div>
                          </SelectItem>
                          <SelectItem value="delivered">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4" />
                              Entregado
                            </div>
                          </SelectItem>
                          <SelectItem value="cancelled">
                            <div className="flex items-center gap-2">
                              <XCircle className="h-4 w-4" />
                              Cancelado
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}