import React from 'react';
import { Award, Target, Users, Shield } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const values = [
    {
      icon: Award,
      title: 'Calidad Premium',
      description: 'Seleccionamos solo los mejores productos con certificación de calidad.',
    },
    {
      icon: Shield,
      title: 'Seguridad Garantizada',
      description: 'Todos nuestros productos cumplen con los más altos estándares de seguridad.',
    },
    {
      icon: Users,
      title: 'Atención Personalizada',
      description: 'Nuestro equipo está siempre disponible para asesorarte.',
    },
    {
      icon: Target,
      title: 'Compromiso',
      description: 'Nos comprometemos con la satisfacción total de nuestros clientes.',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">
          Sobre Destilados THC Quindio
        </h1>
        <p className="text-xl text-muted-foreground">
          Somos la tienda líder en productos de THC de alta calidad en el Quindio,
          comprometidos con ofrecer la mejor experiencia a nuestros clientes.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <Card>
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Nuestra Misión</h2>
            <p className="text-muted-foreground">
              Proporcionar productos de THC de la más alta calidad, garantizando
              seguridad, discreción y satisfacción en cada entrega. Nos esforzamos
              por educar y servir a nuestra comunidad con profesionalismo y respeto.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-4">Nuestra Visión</h2>
            <p className="text-muted-foreground">
              Ser la tienda de referencia en Bogotá para productos de THC,
              reconocidos por nuestra calidad, servicio excepcional y compromiso
              con la comunidad cannábica.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Values */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">Nuestros Valores</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value) => (
            <Card key={value.title} className="text-center">
              <CardContent className="p-6">
                <value.icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                <h3 className="font-semibold mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {value.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="bg-muted rounded-lg p-8 md:p-12">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Nuestro Equipo</h2>
          <p className="text-lg text-muted-foreground mb-6">
            Contamos con un equipo de profesionales apasionados y conocedores
            del mundo del cannabis, listos para brindarte la mejor asesoría
            y servicio.
          </p>
          <p className="text-muted-foreground">
            Desde la selección de productos hasta la entrega final, cada miembro
            de nuestro equipo está comprometido con tu satisfacción.
          </p>
        </div>
      </div>
    </div>
  );
}
