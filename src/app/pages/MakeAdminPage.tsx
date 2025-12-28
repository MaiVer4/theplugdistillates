import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';
import { Shield, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '../components/ui/alert';

interface MakeAdminPageProps {
  onNavigate: (page: string) => void;
}

export function MakeAdminPage({ onNavigate }: MakeAdminPageProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleMakeAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error('Debes iniciar sesión primero');
        onNavigate('login');
        return;
      }

      if (user.email !== email) {
        toast.error('Solo puedes hacer admin a tu propia cuenta desde esta página');
        return;
      }

      // Update the user metadata
      const { error } = await supabase.auth.updateUser({
        data: { 
          role: 'admin',
          name: user.user_metadata?.name || email.split('@')[0]
        }
      });

      if (error) throw error;

      toast.success('¡Ahora eres administrador! Recarga la página para ver los cambios.');
      
      // Refresh the page after 2 seconds
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error: any) {
      toast.error(error.message || 'Error al actualizar el rol');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[calc(100vh-200px)]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">Configurar Administrador</CardTitle>
          </div>
          <CardDescription>
            Convierte tu cuenta en administrador
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Esta página es temporal. Después de crear tu cuenta admin, deberías eliminar esta ruta por seguridad.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleMakeAdmin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Tu Correo Electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <p className="text-sm text-muted-foreground">
                Debes estar logueado con esta cuenta
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Actualizando...' : 'Hacerme Administrador'}
            </Button>
          </form>

          <div className="mt-6 space-y-2 text-sm text-muted-foreground">
            <p className="font-semibold">Instrucciones:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Crea una cuenta normal o inicia sesión</li>
              <li>Ingresa tu email en el campo de arriba</li>
              <li>Haz clic en "Hacerme Administrador"</li>
              <li>Recarga la página para ver los cambios</li>
            </ol>
          </div>

          <Button 
            variant="outline" 
            className="w-full" 
            onClick={() => onNavigate('home')}
          >
            Volver al Inicio
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
