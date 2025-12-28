import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
// In production, set the ALLOWED_ORIGINS env var (comma-separated list) to restrict origins.
const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const corsOrigin = allowedOrigins.length ? allowedOrigins : '*';

app.use(
  "/*",
  cors({
    origin: corsOrigin,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-a7154073/health", (c) => {
  return c.json({ status: "ok" });
});

// ========== AUTHENTICATION ROUTES ==========

// Sign up route - creates new user with role
app.post("/make-server-a7154073/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name, role = 'customer' } = body;

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Error creating user during signup: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user, message: 'User created successfully' });
  } catch (error) {
    console.log(`Server error during signup: ${error}`);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// Get current user info
app.get("/make-server-a7154073/user", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data, error } = await supabase.auth.getUser(accessToken);
    if (error || !data.user) {
      console.log(`Error getting user during authentication check: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Server error getting user: ${error}`);
    return c.json({ error: 'Failed to get user' }, 500);
  }
});

// ========== PRODUCT ROUTES ==========

// Get all products (public)
app.get("/make-server-a7154073/products", async (c) => {
  try {
    const products = await kv.getByPrefix('product:');
    return c.json({ products: products.map(p => p.value) });
  } catch (error) {
    console.log(`Error fetching products: ${error}`);
    return c.json({ error: 'Failed to fetch products' }, 500);
  }
});

// Get single product by ID (public)
app.get("/make-server-a7154073/products/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const product = await kv.get(`product:${id}`);
    
    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }

    return c.json({ product });
  } catch (error) {
    console.log(`Error fetching product: ${error}`);
    return c.json({ error: 'Failed to fetch product' }, 500);
  }
});

// Create product (admin only)
app.post("/make-server-a7154073/products", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      console.log(`Authorization error while creating product: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Check if user is admin
    const role = user.user_metadata?.role;
    if (role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const product = await c.req.json();
    const id = product.id || `prod_${Date.now()}`;
    const productData = { ...product, id, createdAt: new Date().toISOString() };

    await kv.set(`product:${id}`, productData);
    return c.json({ product: productData, message: 'Product created successfully' });
  } catch (error) {
    console.log(`Error creating product: ${error}`);
    return c.json({ error: 'Failed to create product' }, 500);
  }
});

// Update product (admin only)
app.put("/make-server-a7154073/products/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      console.log(`Authorization error while updating product: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const role = user.user_metadata?.role;
    if (role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const id = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(`product:${id}`);
    if (!existing) {
      return c.json({ error: 'Product not found' }, 404);
    }

    const updatedProduct = { ...existing, ...updates, id, updatedAt: new Date().toISOString() };
    await kv.set(`product:${id}`, updatedProduct);

    return c.json({ product: updatedProduct, message: 'Product updated successfully' });
  } catch (error) {
    console.log(`Error updating product: ${error}`);
    return c.json({ error: 'Failed to update product' }, 500);
  }
});

// Delete product (admin only)
app.delete("/make-server-a7154073/products/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      console.log(`Authorization error while deleting product: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const role = user.user_metadata?.role;
    if (role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const id = c.req.param('id');
    await kv.del(`product:${id}`);

    return c.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.log(`Error deleting product: ${error}`);
    return c.json({ error: 'Failed to delete product' }, 500);
  }
});

// ========== ORDER ROUTES ==========

// Create order (authenticated)
app.post("/make-server-a7154073/orders", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      console.log(`Authorization error while creating order: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const orderData = await c.req.json();
    const id = `order_${Date.now()}_${user.id}`;
    const order = {
      ...orderData,
      id,
      userId: user.id,
      userEmail: user.email,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    await kv.set(`order:${id}`, order);
    return c.json({ order, message: 'Order created successfully' });
  } catch (error) {
    console.log(`Error creating order: ${error}`);
    return c.json({ error: 'Failed to create order' }, 500);
  }
});

// Get user's orders (authenticated)
app.get("/make-server-a7154073/orders/my", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      console.log(`Authorization error while fetching user orders: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const allOrders = await kv.getByPrefix('order:');
    const userOrders = allOrders.filter(o => o.value.userId === user.id);

    return c.json({ orders: userOrders.map(o => o.value) });
  } catch (error) {
    console.log(`Error fetching user orders: ${error}`);
    return c.json({ error: 'Failed to fetch orders' }, 500);
  }
});

// Get all orders (admin only)
app.get("/make-server-a7154073/orders", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      console.log(`Authorization error while fetching all orders: ${error?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const role = user.user_metadata?.role;
    if (role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const orders = await kv.getByPrefix('order:');
    return c.json({ orders: orders.map(o => o.value) });
  } catch (error) {
    console.log(`Error fetching all orders: ${error}`);
    return c.json({ error: 'Failed to fetch orders' }, 500);
  }
});

// Initialize sample products on first run
app.post("/make-server-a7154073/init-products", async (c) => {
  try {
    const sampleProducts = [
      {
        id: 'prod_1',
        name: 'Premium THC Oil - Sativa',
        category: 'Destilados Importados',
        price: 89900,
        description: 'Aceite de THC premium importado, ideal para uso medicinal y recreativo. Concentración al 85%.',
        image: 'https://images.unsplash.com/photo-1605281317010-fe5ffe798166?w=800',
        stock: 25,
        featured: true
      },
      {
        id: 'prod_2',
        name: 'Batería Vape 510',
        category: 'Baterías',
        price: 45000,
        description: 'Batería recargable compatible con cartuchos 510. 3 niveles de temperatura ajustables.',
        image: 'https://images.unsplash.com/photo-1611532736573-9f1fa6b9c98b?w=800',
        stock: 50,
        featured: false
      },
      {
        id: 'prod_3',
        name: 'Vape Desechable - Indica',
        category: 'Desechables',
        price: 65000,
        description: 'Vape desechable de 1ml, cepa Indica pura. 300+ inhalaciones aproximadas.',
        image: 'https://images.unsplash.com/photo-1549829267-98738382cf47?w=800',
        stock: 40,
        featured: true
      },
      {
        id: 'prod_4',
        name: 'Aceite THC Nacional - Híbrido',
        category: 'Destilados Nacionales',
        price: 75000,
        description: 'Aceite producido localmente, cepa híbrida balanceada. Concentración al 80%.',
        image: 'https://images.unsplash.com/photo-1585663927731-58108cb97081?w=800',
        stock: 30,
        featured: false
      },
      {
        id: 'prod_5',
        name: 'Kit Completo Vape',
        category: 'Baterías',
        price: 120000,
        description: 'Kit completo: batería premium, cargador USB-C, estuche protector y manual.',
        image: 'https://images.unsplash.com/photo-1579031005194-8e63e0b97c9c?w=800',
        stock: 15,
        featured: true
      },
      {
        id: 'prod_6',
        name: 'Cartucho Recargable Cerámica',
        category: 'Desechables',
        price: 35000,
        description: 'Cartucho recargable con bobina de cerámica. Compatible con aceites y destilados.',
        image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=800',
        stock: 60,
        featured: false
      }
    ];

    for (const product of sampleProducts) {
      await kv.set(`product:${product.id}`, {
        ...product,
        createdAt: new Date().toISOString()
      });
    }

    return c.json({ message: 'Sample products initialized successfully', count: sampleProducts.length });
  } catch (error) {
    console.log(`Error initializing products: ${error}`);
    return c.json({ error: 'Failed to initialize products' }, 500);
  }
});

Deno.serve(app.fetch);
