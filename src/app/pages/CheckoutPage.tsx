import React, { useState } from 'react';
import { ArrowLeft, CreditCard, MessageCircle, Package, MapPin, User, Phone } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';

interface CheckoutPageProps {
  onNavigate: (page: string) => void;
}

type PaymentMethod = 'nequi-web' | 'nequi-whatsapp';

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Datos de envío
  const [shippingData, setShippingData] = useState({
    name: user?.user_metadata?.name || '',
    phone: '',
    address: '',
    city: 'Bogotá',
    notes: '',
  });

  // Método de pago
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('nequi-web');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setShippingData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Debes iniciar sesión para continuar');
      onNavigate('login');
      return;
    }

    // Validaciones
    if (!shippingData.name.trim()) {
      toast.error('Por favor ingresa tu nombre completo');
      return;
    }

    if (!shippingData.phone.trim() || shippingData.phone.length < 10) {
      toast.error('Por favor ingresa un número de teléfono válido');
      return;
    }

    if (!shippingData.address.trim()) {
      toast.error('Por favor ingresa tu dirección de envío');
      return;
    }

    setLoading(true);

    try {
      // Crear la orden en Supabase
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          user_email: user.email || '',
          user_name: shippingData.name,
          user_phone: shippingData.phone,
          user_address: shippingData.address,
          user_city: shippingData.city,
          status: 'pending',
          subtotal: totalPrice,
          shipping_cost: 0,
          tax: 0,
          total: totalPrice,
          payment_method: paymentMethod === 'nequi-web' ? 'Nequi - Pago Web' : 'Nequi - WhatsApp',
          payment_status: 'pending',
          notes: shippingData.notes,
        })
        .select()
        .single();

      if (orderError) {
        console.error('Error creando orden:', orderError);
        throw new Error('Error al crear la orden');
      }

      // Crear los items de la orden
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        product_image: item.image,
        product_category: item.category,
        quantity: item.quantity,
        unit_price: item.price,
        subtotal: item.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Error creando items:', itemsError);
        throw new Error('Error al crear los items del pedido');
      }

      // Actualizar el perfil del usuario con los datos de envío
      await supabase
        .from('user_profiles')
        .update({
          name: shippingData.name,
          phone: shippingData.phone,
          address: shippingData.address,
          city: shippingData.city,
        })
        .eq('id', user.id);

      // Limpiar carrito
      clearCart();

      // Redirigir según método de pago
      if (paymentMethod === 'nequi-whatsapp') {
        // Crear mensaje de WhatsApp
        const message = `Hola! Acabo de realizar un pedido #${order.id.slice(0, 8)}
        
📦 *Detalles del pedido:*
${items.map(item => `- ${item.name} x${item.quantity} ($${item.price.toLocaleString('es-CO')})`).join('\n')}

💰 *Total:* $${totalPrice.toLocaleString('es-CO')}

📍 *Datos de envío:*
Nombre: ${shippingData.name}
Teléfono: ${shippingData.phone}
Dirección: ${shippingData.address}, ${shippingData.city}
${shippingData.notes ? `Notas: ${shippingData.notes}` : ''}

Deseo pagar por Nequi. ¿Podrían enviarme los datos?`;

        const whatsappNumber = '573219395309'; 
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        
        toast.success('¡Pedido creado! Redirigiendo a WhatsApp...');
        window.open(whatsappUrl, '_blank');
        
        setTimeout(() => {
          onNavigate('orders');
        }, 1500);
      } else {
        // Pago por web - mostrar instrucciones de Nequi
        toast.success('¡Pedido creado exitosamente!');
        onNavigate('orders');
      }

    } catch (error: any) {
      console.error('Error completo:', error);
      toast.error(error.message || 'Error al procesar el pedido');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center max-w-md mx-auto">
          <Package className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Tu carrito está vacío</h2>
          <p className="text-muted-foreground mb-6">
            Agrega productos para comenzar tu pedido
          </p>
          <Button onClick={() => onNavigate('catalog')}>
            Ver Catálogo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => onNavigate('cart')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver al Carrito
      </Button>

      <h1 className="text-4xl font-bold mb-8">Finalizar Pedido</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulario de envío y pago */}
          <div className="lg:col-span-2 space-y-6">
            {/* Datos de Envío */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Datos de Envío
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      <User className="inline h-4 w-4 mr-1" />
                      Nombre Completo *
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      value={shippingData.name}
                      onChange={handleInputChange}
                      placeholder="Juan Pérez"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      <Phone className="inline h-4 w-4 mr-1" />
                      Teléfono / WhatsApp *
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={shippingData.phone}
                      onChange={handleInputChange}
                      placeholder="3001234567"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Dirección Completa *</Label>
                  <Input
                    id="address"
                    name="address"
                    value={shippingData.address}
                    onChange={handleInputChange}
                    placeholder="Calle 123 # 45-67, Apto 301"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">Ciudad *</Label>
                  <Input
                    id="city"
                    name="city"
                    value={shippingData.city}
                    onChange={handleInputChange}
                    placeholder="Bogotá"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notas Adicionales (Opcional)</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={shippingData.notes}
                    onChange={handleInputChange}
                    placeholder="Ej: Portería, horario preferido, etc."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Método de Pago */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Método de Pago
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                >
                  <div className="space-y-3">
                    {/* Nequi Web */}
                    <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                      <RadioGroupItem value="nequi-web" id="nequi-web" />
                      <Label htmlFor="nequi-web" className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-2 mb-1">
                          <CreditCard className="h-5 w-5 text-purple-600" />
                          <span className="font-semibold">Pago por Nequi - Web</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Te enviaremos los datos de Nequi para que realices el pago y luego confirmes tu pedido.
                        </p>
                      </Label>
                    </div>

                    {/* Nequi WhatsApp */}
                    <div className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-accent cursor-pointer">
                      <RadioGroupItem value="nequi-whatsapp" id="nequi-whatsapp" />
                      <Label htmlFor="nequi-whatsapp" className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-2 mb-1">
                          <MessageCircle className="h-5 w-5 text-green-600" />
                          <span className="font-semibold">Pago por Nequi - WhatsApp</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Envía tu pedido por WhatsApp y coordina el pago directamente con nosotros.
                        </p>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Resumen del Pedido */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Resumen del Pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          x{item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">
                        ${(item.price * item.quantity).toLocaleString('es-CO')}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${totalPrice.toLocaleString('es-CO')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Envío</span>
                    <span className="text-green-600">Gratis</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>${totalPrice.toLocaleString('es-CO')}</span>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={loading}
                >
                  {loading ? 'Procesando...' : 'Confirmar Pedido'}
                </Button>

                <div className="mt-4 text-sm text-muted-foreground text-center space-y-1">
                  <p>✅ Envío gratis en Bogotá</p>
                  <p>🚚 Entrega en 24-48 horas</p>
                  <p>🔒 Pago seguro</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
