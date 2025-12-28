import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';

interface Order {
  id: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    subtotal: number;
  }>;
  total: number;
  status: string;
  createdAt: string;
}

interface OrdersPageProps {
  onNavigate: (page: string) => void;
}

export function OrdersPage({ onNavigate }: OrdersPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch orders with their items
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          user_email,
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
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) {
        toast.error('Error al cargar pedidos');
      } else if (data) {
        // Transform data to match our Order interface
        const transformedOrders = data.map(order => ({
          id: order.id,
          items: (order.order_items || []).map((item: any) => ({
            productId: '',
            name: item.product_name,
            price: item.unit_price,
            quantity: item.quantity,
            subtotal: item.subtotal
          })),
          total: order.total,
          status: order.status,
          createdAt: order.created_at
        }));
        setOrders(transformedOrders);
      }
    } catch (error) {
      toast.error('Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8">Mis Pedidos</h1>
        <div className="text-center max-w-md mx-auto">
          <Package className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">No tienes pedidos aún</h2>
          <p className="text-muted-foreground mb-6">
            Realiza tu primer pedido para verlo aquí
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Mis Pedidos</h1>

      <div className="space-y-6">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-2">
                <div>
                  <h3 className="font-semibold text-lg">
                    Pedido #{order.id.slice(-8).toUpperCase()}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('es-CO', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <Badge
                  variant={order.status === 'pending' ? 'secondary' : 'default'}
                  className="capitalize"
                >
                  {order.status === 'pending' ? 'Pendiente' : order.status}
                </Badge>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Productos:</h4>
                <div className="space-y-2">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center text-sm"
                    >
                      <span>
                        {item.name} <span className="text-muted-foreground">x{item.quantity}</span>
                      </span>
                      <span className="font-medium">
                        ${item.subtotal.toLocaleString('es-CO')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t mt-4 pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total:</span>
                  <span className="font-bold text-xl">
                    ${order.total.toLocaleString('es-CO')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}