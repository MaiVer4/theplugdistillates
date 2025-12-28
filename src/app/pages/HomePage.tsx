import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Package,
  Truck,
  Shield,
  Star,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { supabase } from "../utils/supabase";
import { useCart } from "../contexts/CartContext";
import { toast } from "sonner";
import productsData from "../../data/products.json";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  featured?: boolean;
}

interface HomePageProps {
  onNavigate: (page: string, productId?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [featuredProducts, setFeaturedProducts] = useState<
    Product[]
  >([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const { data: productsFromDB, error } = await supabase
        .from("products")
        .select("*");

      if (!error && productsFromDB && productsFromDB.length > 0) {
        const featured = productsFromDB
          .filter((p: Product) => p.featured)
          .slice(0, 3);
        setFeaturedProducts(featured);
      } else {
        // Fallback to admin_products in localStorage
        const adminProducts = localStorage.getItem('admin_products');
        if (adminProducts) {
          const featured = JSON.parse(adminProducts)
            .filter((p: Product) => p.featured)
            .slice(0, 3);
          setFeaturedProducts(featured);
        } else {
          const featured = productsData
            .filter((p) => p.featured)
            .slice(0, 3);
          setFeaturedProducts(featured);
          localStorage.setItem('admin_products', JSON.stringify(productsData));
        }
      }
    } catch (error) {
      // Fallback to admin_products in localStorage
      const adminProducts = localStorage.getItem('admin_products');
      if (adminProducts) {
        const featured = JSON.parse(adminProducts)
          .filter((p: Product) => p.featured)
          .slice(0, 3);
        setFeaturedProducts(featured);
      } else {
        const featured = productsData
          .filter((p) => p.featured)
          .slice(0, 3);
        setFeaturedProducts(featured);
        localStorage.setItem('admin_products', JSON.stringify(productsData));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
    toast.success(`${product.name} agregado al carrito`);
  };

  const categories = [
    {
      name: "Destilados Importados",
      description: "Premium THC de importación",
      icon: Package,
    },
    {
      name: "Baterías",
      description: "Equipos y accesorios",
      icon: Shield,
    },
    {
      name: "Desechables",
      description: "Vapes listos para usar",
      icon: Star,
    },
    {
      name: "Destilados Nacionales",
      description: "Producción local de calidad",
      icon: Truck,
    },
  ];

  const benefits = [
    {
      icon: Truck,
      title: "Envío Rápido",
      description: "Entrega en 24-48 horas en Bogotá",
    },
    {
      icon: Shield,
      title: "Calidad Garantizada",
      description: "Productos certificados y seguros",
    },
    {
      icon: Package,
      title: "Empaque Discreto",
      description: "Total privacidad en tus pedidos",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-green-600 to-emerald-600 text-white py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Destilados THC de Alta Calidad en el Quindio
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-green-100">
              Tu tienda de confianza para productos premium de
              THC
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                variant="secondary"
                onClick={() => onNavigate("catalog")}
                className="text-lg"
              >
                Ver Catálogo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => onNavigate("contact")}
                className="text-lg bg-white/10 border-white text-white hover:bg-white/20"
              >
                Contactar
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Nuestras Categorías
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Card
                key={category.name}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onNavigate("catalog")}
              >
                <CardContent className="p-6 text-center">
                  <category.icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="font-semibold mb-2">
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {category.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold">
              Productos Destacados
            </h2>
            <Button
              variant="outline"
              onClick={() => onNavigate("catalog")}
            >
              Ver Todos
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="aspect-square bg-muted animate-pulse" />
                  <CardContent className="p-4">
                    <div className="h-6 bg-muted rounded animate-pulse mb-2" />
                    <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div
                    className="aspect-square overflow-hidden cursor-pointer"
                    onClick={() =>
                      onNavigate("product", product.id)
                    }
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      {product.category}
                    </p>
                    <h3 className="font-semibold mb-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">
                        ${product.price.toLocaleString("es-CO")}
                      </span>
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(product)}
                      >
                        Agregar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="text-center">
                <benefit.icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold text-lg mb-2">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
            <CardContent className="p-8 md:p-12 text-center">
              <h2 className="text-3xl font-bold mb-4">
                Suscríbete a Nuestro Newsletter
              </h2>
              <p className="text-green-100 mb-6">
                Recibe ofertas exclusivas y novedades
                directamente en tu correo
              </p>
              <form
                className="max-w-md mx-auto flex flex-col sm:flex-row gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  toast.success("¡Gracias por suscribirte!");
                }}
              >
                <input
                  type="email"
                  placeholder="Tu correo electrónico"
                  required
                  className="flex-1 px-4 py-2 rounded-lg text-gray-900"
                />
                <Button type="submit" variant="secondary">
                  Suscribirse
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}