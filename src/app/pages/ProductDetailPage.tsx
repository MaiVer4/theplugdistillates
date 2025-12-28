import React, { useEffect, useState } from 'react';
import { ArrowLeft, Star, ShoppingCart } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { supabase } from '../utils/supabase';
import { useCart } from '../contexts/CartContext';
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
  rating?: number;
  reviews?: number;
}

interface ProductDetailPageProps {
  productId: string;
  onNavigate: (page: string, productId?: string) => void;
}

export function ProductDetailPage({ productId, onNavigate }: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();
      
      if (!error && data) {
        setProduct(data);
      } else {
        // Fallback to admin_products in localStorage
        const adminProducts = localStorage.getItem('admin_products');
        if (adminProducts) {
          const localProduct = JSON.parse(adminProducts).find((p: Product) => p.id === productId);
          if (localProduct) {
            setProduct(localProduct);
          } else {
            toast.error('Producto no encontrado');
            onNavigate('catalog');
          }
        } else {
          const localProduct = productsData.find(p => p.id === productId);
          if (localProduct) {
            setProduct(localProduct);
          } else {
            toast.error('Producto no encontrado');
            onNavigate('catalog');
          }
        }
      }
    } catch (error) {
      // Fallback to admin_products in localStorage
      const adminProducts = localStorage.getItem('admin_products');
      if (adminProducts) {
        const localProduct = JSON.parse(adminProducts).find((p: Product) => p.id === productId);
        if (localProduct) {
          setProduct(localProduct);
        } else {
          toast.error('Producto no encontrado');
          onNavigate('catalog');
        }
      } else {
        const localProduct = productsData.find(p => p.id === productId);
        if (localProduct) {
          setProduct(localProduct);
        } else {
          toast.error('Producto no encontrado');
          onNavigate('catalog');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (product.stock <= 0) {
      toast.error('Producto agotado');
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      });
    }

    toast.success(`${quantity} ${product.name} agregado(s) al carrito`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-48 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="aspect-square bg-muted rounded-lg" />
            <div className="space-y-4">
              <div className="h-10 bg-muted rounded w-3/4" />
              <div className="h-6 bg-muted rounded w-1/2" />
              <div className="h-24 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => onNavigate('catalog')}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver al catálogo
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Image */}
        <div>
          <Card className="overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-auto"
            />
          </Card>
        </div>

        {/* Product Info */}
        <div>
          <Badge variant="secondary" className="mb-2">
            {product.category}
          </Badge>
          
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            {product.name}
          </h1>

          {product.rating && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.rating || 0)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.rating} ({product.reviews} reseñas)
              </span>
            </div>
          )}

          <div className="text-3xl font-bold mb-6">
            ${product.price.toLocaleString('es-CO')}
          </div>

          <div className="prose prose-sm mb-6">
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Disponibilidad:</span>
                {product.stock > 0 ? (
                  <span className="text-green-600 font-medium">
                    {product.stock} en stock
                  </span>
                ) : (
                  <span className="text-red-600 font-medium">Agotado</span>
                )}
              </div>
            </CardContent>
          </Card>

          {product.stock > 0 && (
            <>
              <div className="flex items-center gap-4 mb-6">
                <span className="font-medium">Cantidad:</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex gap-4">
                <Button size="lg" className="flex-1" onClick={handleAddToCart}>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Agregar al Carrito
                </Button>
              </div>
            </>
          )}

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <ul className="space-y-2 text-sm">
              <li>✓ Envío gratis en Bogotá</li>
              <li>✓ Entrega en 24-48 horas</li>
              <li>✓ Empaque discreto</li>
              <li>✓ Pago seguro</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}